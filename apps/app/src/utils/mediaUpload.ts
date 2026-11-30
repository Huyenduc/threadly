import { File, UploadType } from "expo-file-system";
import blobUtil from "react-native-blob-util";
import {
  completeMediaUpload,
  createUploadPartUrl,
  initiateMediaUpload,
  listUploadedParts,
} from "@/api/posts";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import type {
  InitiateMultipartUploadResponse,
  PostMediaResponse,
} from "@/types/posts";
import { getFileSize } from "@/utils/postMedia";
import { runWithConcurrency } from "@/utils/runWithConcurrency";

const PART_CONCURRENCY = 3;
const PART_MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

type FilePart = {
  partNumber: number;
  start: number;
  end: number;
};

export async function uploadPostMedia(
  media: SelectedMedia,
  postMedia: PostMediaResponse,
): Promise<void> {
  assertFileMatchesExpectedSize(media.uri, postMedia.sizeBytes);

  const upload = await initiateMediaUpload(postMedia.id);

  if (upload.type === "SINGLE") {
    await withRetry(() =>
      putFile(
        media.uri,
        upload.uploadUrl,
        upload.requiredHeaders,
        postMedia.mimeType,
      ),
    );
  } else {
    await uploadMultipart(media.uri, postMedia.sizeBytes, upload);
  }

  await completeMediaUpload(upload.uploadId);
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
): Promise<void> {
  const pendingParts = await getPendingParts(upload, sizeBytes);
  if (pendingParts.length === 0) {
    return;
  }

  const source = await prepareSource(uri, upload.uploadId);

  try {
    await runWithConcurrency(pendingParts, PART_CONCURRENCY, (part) =>
      withRetry((attempt) =>
        uploadPart(source.path, upload.uploadId, part, attempt),
      ),
    );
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
