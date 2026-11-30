import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import type { CreatePostMediaInput, PostMediaType } from "@/types/posts";

export type MediaKind = "image" | "video";

export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 200 * 1024 * 1024;

export type MediaValidationErrorCode =
  | "UNSUPPORTED_FILE_TYPE"
  | "IMAGE_TOO_LARGE"
  | "VIDEO_TOO_LARGE"
  | "UNREADABLE_FILE";

export class MediaValidationError extends Error {
  readonly code: MediaValidationErrorCode;

  constructor(code: MediaValidationErrorCode, message: string) {
    super(message);
    this.name = "MediaValidationError";
    this.code = code;
  }
}

const SUPPORTED_MIME_TYPES: Record<MediaKind, ReadonlySet<string>> = {
  image: new Set(["image/jpeg", "image/png", "image/webp"]),
  video: new Set(["video/mp4", "video/quicktime"]),
};

export function toPostMediaType(kind: MediaKind): PostMediaType {
  switch (kind) {
    case "image":
      return "IMAGE";
    case "video":
      return "VIDEO";
  }
}

export function createClientRequestId(): string {
  return Crypto.randomUUID();
}

export function getFileSize(uri: string): number | null {
  try {
    const file = new File(uri);
    return file.size > 0 ? file.size : null;
  } catch {
    return null;
  }
}

export function buildSelectedMediaPayload(
  media: SelectedMedia,
): CreatePostMediaInput {
  const file = new File(media.uri);
  const mimeType = file.type;

  if (!SUPPORTED_MIME_TYPES[media.mediaType].has(mimeType)) {
    throw new MediaValidationError(
      "UNSUPPORTED_FILE_TYPE",
      `Unsupported ${media.mediaType} file type: ${mimeType || "unknown"}`,
    );
  }

  const sizeBytes =
    media.fileSize && media.fileSize > 0 ? media.fileSize : file.size;

  if (!sizeBytes || !Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) {
    throw new MediaValidationError(
      "UNREADABLE_FILE",
      `Unable to determine the size of ${media.filename}`,
    );
  }

  const maxBytes =
    media.mediaType === "video" ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;
  if (sizeBytes > maxBytes) {
    throw new MediaValidationError(
      media.mediaType === "video" ? "VIDEO_TOO_LARGE" : "IMAGE_TOO_LARGE",
      `${media.mediaType === "video" ? "Video" : "Image"} exceeds the upload size limit`,
    );
  }

  return {
    type: toPostMediaType(media.mediaType),
    originalFilename: media.filename || undefined,
    mimeType,
    sizeBytes,
    width: media.width > 0 ? media.width : undefined,
    height: media.height > 0 ? media.height : undefined,
    durationMs:
      media.mediaType === "video" &&
      media.duration !== null &&
      media.duration >= 0
        ? Math.round(media.duration)
        : undefined,
  };
}
