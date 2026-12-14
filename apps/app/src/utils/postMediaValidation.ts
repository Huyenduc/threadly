import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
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

const HEIF_MIME_TYPES = new Set(["image/heic", "image/heif"]);

const SUPPORTED_MIME_TYPES: Record<MediaKind, ReadonlySet<string>> = {
  image: new Set(["image/jpeg", "image/png", "image/webp"]),
  video: new Set(["video/mp4", "video/quicktime"]),
};

function needsJpegConversion(media: SelectedMedia): boolean {
  if (media.mediaType !== "image") {
    return false;
  }

  const mimeType = new File(media.uri).type;
  if (HEIF_MIME_TYPES.has(mimeType)) {
    return true;
  }

  return !mimeType && /\.(heic|heif)$/i.test(media.filename);
}

function replaceExtensionWithJpg(filename: string): string {
  const next = filename.replace(/\.[^.]+$/, ".jpg");
  return next === filename ? `${filename}.jpg` : next;
}

/** Converts iOS HEIC/HEIF photos to JPEG so they match backend-supported formats and render cross-platform. */
export async function normalizeSelectedMedia(
  media: SelectedMedia,
): Promise<SelectedMedia> {
  if (!needsJpegConversion(media)) {
    return media;
  }

  const rendered = await ImageManipulator.manipulate(media.uri).renderAsync();
  const result = await rendered.saveAsync({
    compress: 0.9,
    format: SaveFormat.JPEG,
  });
  const convertedFile = new File(result.uri);

  return {
    ...media,
    uri: result.uri,
    filename: replaceExtensionWithJpg(media.filename),
    width: result.width,
    height: result.height,
    fileSize: convertedFile.size > 0 ? convertedFile.size : undefined,
  };
}

export function toPostMediaType(kind: MediaKind): PostMediaType {
  switch (kind) {
    case "image":
      return "IMAGE";
    case "video":
      return "VIDEO";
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

  const sizeBytes = file.size > 0 ? file.size : media.fileSize;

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
    originalFilename: media.filename ?? undefined,
    mimeType,
    sizeBytes,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    durationMs:
      media.mediaType === "video" &&
      media.duration !== null &&
      media.duration >= 0
        ? Math.round(media.duration)
        : undefined,
  };
}
