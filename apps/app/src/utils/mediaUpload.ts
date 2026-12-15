import { File, UploadType } from "expo-file-system";
import blobUtil from "react-native-blob-util";
import {
  completeMediaUpload,
  createUploadPartUrl,
  initiateMediaUpload,
  listUploadedParts,
} from "@/api/posts";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import type { InitiateMultipartUploadResponse } from "@/types/posts";
import { buildSelectedMediaPayload } from "@/utils/postMediaValidation";
import { runWithConcurrency } from "@/utils/runWithConcurrency";

const PART_CONCURRENCY = 3;
const PART_MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

type FilePart = {
  partNumber: number;
  start: number;
  end: number;
};

type UploadSelectedMediaOptions = {
  signal?: AbortSignal;
  onInitiated?: (mediaId: string) => void;
};

export async function uploadSelectedMedia(
  media: SelectedMedia,
  options?: UploadSelectedMediaOptions,
): Promise<string> {
  const payload = buildSelectedMediaPayload(media);
  assertFileMatchesExpectedSize(media.uri, payload.sizeBytes);
  throwIfAborted(options?.signal);

  const upload = await initiateMediaUpload(payload);
  options?.onInitiated?.(upload.mediaId);
  throwIfAborted(options?.signal);

  if (upload.type === "SINGLE") {
    await withRetry(() =>
      putFile(
        media.uri,
        upload.uploadUrl,
        upload.requiredHeaders,
        payload.mimeType,
      ),
    );
  } else {
    await uploadMultipart(
      media.uri,
      payload.sizeBytes,
      upload,
      options?.signal,
    );
  }

  throwIfAborted(options?.signal);
  await completeMediaUpload(upload.uploadId);
  return upload.mediaId;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new Error("Media upload aborted");
  }
}

function assertFileMatchesExpectedSize(
  uri: string,
  expectedSizeBytes: number,
): void {
  const actualSize = getFileSize(uri);
  if (actualSize === null) {
    throw new Error("Unable to read the selected media file");
  }
  if (actualSize !== expectedSizeBytes) {
    throw new Error("The selected media file changed before upload");
  }
}

function getFileSize(uri: string): number | null {
  try {
    const file = new File(uri);
    return file.size > 0 ? file.size : null;
  } catch {
    return null;
  }
}

async function putFile(
  uri: string,
  url: string,
  headers: Record<string, string>,
  mimeType: string,
): Promise<void> {
  const result = await new File(uri).upload(url, {
    httpMethod: "PUT",
    headers,
    mimeType,
    uploadType: UploadType.BINARY_CONTENT,
  });

  // 412: object already uploaded by a previous attempt; server verifies it on complete.
  if (result.status === 412) {
    return;
  }

  if (result.status >= 400) {
    throw uploadError(result.status, result.body);
  }
}

async function uploadMultipart(
  uri: string,
  sizeBytes: number,
  upload: InitiateMultipartUploadResponse,
  signal?: AbortSignal,
): Promise<void> {
  const pendingParts = await getPendingParts(upload, sizeBytes);
  if (pendingParts.length === 0) {
    return;
  }

  const source = await prepareSource(uri, upload.uploadId);

  try {
    await runWithConcurrency(pendingParts, PART_CONCURRENCY, (part) => {
      throwIfAborted(signal);
      return withRetry((attempt) => {
        throwIfAborted(signal);
        return uploadPart(source.path, upload.uploadId, part, attempt);
      });
    });
  } finally {
    await source.cleanup().catch(() => undefined);
  }
}

/** Parts not yet on R2 with the expected size (enables resume). */
async function getPendingParts(
  upload: InitiateMultipartUploadResponse,
  sizeBytes: number,
): Promise<FilePart[]> {
  const { parts } = await listUploadedParts(upload.uploadId);
  const uploadedSizes = new Map(
    parts.map((part) => [part.partNumber, part.size]),
  );
  const pendingParts: FilePart[] = [];

  for (let partNumber = 1; partNumber <= upload.totalParts; partNumber += 1) {
    const start = (partNumber - 1) * upload.partSizeBytes;
    const end = Math.min(start + upload.partSizeBytes, sizeBytes);

    if (uploadedSizes.get(partNumber) !== end - start) {
      pendingParts.push({ partNumber, start, end });
    }
  }

  return pendingParts;
}

async function uploadPart(
  sourcePath: string,
  uploadId: string,
  { partNumber, start, end }: FilePart,
  attempt: number,
): Promise<void> {
  // Fresh URL per attempt so retries never use an expired one.
  const { uploadUrl, requiredHeaders } = await createUploadPartUrl(
    uploadId,
    partNumber,
  );
  const chunkPath = `${blobUtil.fs.dirs.CacheDir}/${uploadId}-${partNumber}-${attempt}.part`;

  try {
    await blobUtil.fs.slice(sourcePath, chunkPath, start, end);
    const response = await blobUtil.fetch(
      "PUT",
      uploadUrl,
      requiredHeaders,
      blobUtil.wrap(chunkPath),
    );
    const status = response.info().status;

    if (status >= 400) {
      throw uploadError(status, await response.text());
    }
  } finally {
    await removeFile(chunkPath).catch(() => undefined);
  }
}

/** blob-util cannot slice `content://` URIs, so those are copied to cache first. */
async function prepareSource(uri: string, uploadId: string) {
  if (!uri.startsWith("content://")) {
    return { path: toFilePath(uri), cleanup: async () => undefined };
  }

  const stagedPath = `${blobUtil.fs.dirs.CacheDir}/${uploadId}-source`;
  const cleanup = () => removeFile(stagedPath);

  try {
    await blobUtil.MediaCollection.copyToInternal(uri, stagedPath);
  } catch (error) {
    await cleanup().catch(() => undefined);
    throw error;
  }

  return { path: stagedPath, cleanup };
}

function toFilePath(uri: string): string {
  if (!uri.includes("://")) {
    return uri;
  }

  if (!uri.startsWith("file://")) {
    throw new Error(`Unsupported media URI scheme: ${uri.split(":", 1)[0]}`);
  }

  return decodeURIComponent(uri.slice("file://".length));
}

async function removeFile(path: string): Promise<void> {
  if (await blobUtil.fs.exists(path)) {
    await blobUtil.fs.unlink(path);
  }
}

async function withRetry(
  task: (attempt: number) => Promise<void>,
): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt >= PART_MAX_ATTEMPTS) {
        throw error;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY_MS * attempt),
      );
    }
  }
}

function uploadError(status: number, body: string | undefined): Error {
  return new Error(`Media upload failed (${status}): ${body || "unknown"}`);
}
