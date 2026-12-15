export const SINGLE_UPLOAD_MAX_BYTES = 100 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 200 * 1024 * 1024;
export const MULTIPART_PART_SIZE_BYTES = 10 * 1024 * 1024;
export const MULTIPART_SESSION_LIFETIME_MS = 24 * 60 * 60 * 1000;

export const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const VIDEO_MIME_TYPES = new Set(["video/mp4", "video/quicktime"]);

export const MEDIA_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
};
