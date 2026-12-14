import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import {
  buildSelectedMediaPayload,
  IMAGE_MAX_BYTES,
  type MediaValidationError,
  normalizeSelectedMedia,
  toPostMediaType,
  VIDEO_MAX_BYTES,
} from "./postMediaValidation";

const mockFileRegistry = new Map<string, { type: string; size: number }>();
const mockSaveAsync = vi.fn();
const mockRenderAsync = vi.fn(async () => ({
  saveAsync: mockSaveAsync,
}));
const mockManipulate = vi.fn((_uri: string) => ({
  renderAsync: mockRenderAsync,
}));

vi.mock("expo-image-manipulator", () => ({
  SaveFormat: { JPEG: "jpeg" },
  ImageManipulator: {
    manipulate: (uri: string) => mockManipulate(uri),
  },
}));

vi.mock("expo-file-system", () => ({
  File: class MockFile {
    readonly type: string;
    readonly size: number;

    constructor(uri: string) {
      const entry = mockFileRegistry.get(uri);
      this.type = entry?.type ?? "";
      this.size = entry?.size ?? 0;
    }
  },
}));

beforeEach(() => {
  mockFileRegistry.clear();
  vi.clearAllMocks();
});

describe("toPostMediaType", () => {
  it("converts asset kinds to backend enum values", () => {
    expect(toPostMediaType("image")).toBe("IMAGE");
    expect(toPostMediaType("video")).toBe("VIDEO");
  });
});

describe("buildSelectedMediaPayload", () => {
  it("reads mimeType and size from expo-file-system File", () => {
    mockFileRegistry.set("file:///tmp/test.jpg", {
      type: "image/jpeg",
      size: 2_048,
    });

    const payload = buildSelectedMediaPayload({
      id: "asset-1",
      uri: "file:///tmp/test.jpg",
      filename: "test.jpg",
      mediaType: "image" as SelectedMedia["mediaType"],
      width: 1200,
      height: 800,
      duration: null,
    });

    expect(payload.sizeBytes).toBe(2_048);
    expect(payload.mimeType).toBe("image/jpeg");
  });

  it("prefers the actual file size on disk over picker metadata when available", () => {
    mockFileRegistry.set("file:///tmp/test.jpg", {
      type: "image/jpeg",
      size: 4_096,
    });

    const payload = buildSelectedMediaPayload({
      id: "asset-1",
      uri: "file:///tmp/test.jpg",
      filename: "test.jpg",
      mediaType: "image" as SelectedMedia["mediaType"],
      width: 1200,
      height: 800,
      duration: null,
      fileSize: 1_024,
    });

    expect(payload.sizeBytes).toBe(4_096);
    expect(payload.mimeType).toBe("image/jpeg");
  });

  it("falls back to picker file size when file.size is unavailable", () => {
    mockFileRegistry.set("file:///tmp/test.jpg", {
      type: "image/jpeg",
      size: 0,
    });

    const payload = buildSelectedMediaPayload({
      id: "asset-1",
      uri: "file:///tmp/test.jpg",
      filename: "test.jpg",
      mediaType: "image" as SelectedMedia["mediaType"],
      width: 1200,
      height: 800,
      duration: null,
      fileSize: 1_024,
    });

    expect(payload.sizeBytes).toBe(1_024);
  });

  it("keeps the video duration returned by MediaLibrary in milliseconds", () => {
    mockFileRegistry.set("file:///tmp/video.mp4", {
      type: "video/mp4",
      size: 2_048,
    });

    const payload = buildSelectedMediaPayload({
      id: "asset-video",
      uri: "file:///tmp/video.mp4",
      filename: "video.mp4",
      mediaType: "video" as SelectedMedia["mediaType"],
      width: 1920,
      height: 1080,
      duration: 30_000,
      fileSize: 2_048,
    });

    expect(payload.durationMs).toBe(30_000);
  });

  it("omits durationMs when video duration is null", () => {
    mockFileRegistry.set("file:///tmp/video.mp4", {
      type: "video/mp4",
      size: 2_048,
    });

    const payload = buildSelectedMediaPayload({
      id: "asset-video-null-duration",
      uri: "file:///tmp/video.mp4",
      filename: "video.mp4",
      mediaType: "video" as SelectedMedia["mediaType"],
      width: 1920,
      height: 1080,
      duration: null,
      fileSize: 2_048,
    });

    expect(payload.durationMs).toBeUndefined();
  });

  it("rejects unsupported or mismatched mime types", () => {
    mockFileRegistry.set("file:///tmp/photo.gif", {
      type: "image/gif",
      size: 1_024,
    });

    expect(() =>
      buildSelectedMediaPayload({
        id: "asset-gif",
        uri: "file:///tmp/photo.gif",
        filename: "photo.gif",
        mediaType: "image" as SelectedMedia["mediaType"],
        width: 400,
        height: 400,
        duration: null,
      }),
    ).toThrow("Unsupported image file type");
  });

  it("rejects images and videos that exceed size limits", () => {
    mockFileRegistry.set("file:///tmp/large.jpg", {
      type: "image/jpeg",
      size: IMAGE_MAX_BYTES + 1,
    });
    mockFileRegistry.set("file:///tmp/large.mp4", {
      type: "video/mp4",
      size: VIDEO_MAX_BYTES + 1,
    });

    expect(() =>
      buildSelectedMediaPayload({
        id: "asset-large-image",
        uri: "file:///tmp/large.jpg",
        filename: "large.jpg",
        mediaType: "image" as SelectedMedia["mediaType"],
        width: 1200,
        height: 800,
        duration: null,
      }),
    ).toThrowError(
      expect.objectContaining({
        name: "MediaValidationError",
        code: "IMAGE_TOO_LARGE",
      } satisfies Partial<MediaValidationError>),
    );

    expect(() =>
      buildSelectedMediaPayload({
        id: "asset-large-video",
        uri: "file:///tmp/large.mp4",
        filename: "large.mp4",
        mediaType: "video" as SelectedMedia["mediaType"],
        width: 1920,
        height: 1080,
        duration: 10_000,
      }),
    ).toThrowError(
      expect.objectContaining({
        name: "MediaValidationError",
        code: "VIDEO_TOO_LARGE",
      } satisfies Partial<MediaValidationError>),
    );
  });

  it("rejects media if the actual file size cannot be resolved", () => {
    mockFileRegistry.set("content://unknown/test.mov", {
      type: "video/quicktime",
      size: 0,
    });

    expect(() =>
      buildSelectedMediaPayload({
        id: "asset-2",
        uri: "content://unknown/test.mov",
        filename: "IMG_4516.MOV",
        mediaType: "video" as SelectedMedia["mediaType"],
        width: 1920,
        height: 1080,
        duration: 30,
      }),
    ).toThrow("Unable to determine the size of IMG_4516.MOV");
  });
});

describe("normalizeSelectedMedia", () => {
  it("keeps non-HEIC images and videos unchanged", async () => {
    mockFileRegistry.set("file:///tmp/photo.jpg", {
      type: "image/jpeg",
      size: 2_048,
    });
    const jpgMedia: SelectedMedia = {
      id: "asset-jpg",
      uri: "file:///tmp/photo.jpg",
      filename: "photo.jpg",
      mediaType: "image" as SelectedMedia["mediaType"],
      width: 1200,
      height: 800,
      duration: null,
      fileSize: 2_048,
    };

    const result = await normalizeSelectedMedia(jpgMedia);

    expect(result).toBe(jpgMedia);
    expect(mockManipulate).not.toHaveBeenCalled();
  });

  it("converts HEIC images to JPEG and updates file metadata", async () => {
    mockFileRegistry.set("file:///tmp/IMG_0001.HEIC", {
      type: "image/heic",
      size: 5_000,
    });
    mockFileRegistry.set("file:///cache/converted.jpg", {
      type: "image/jpeg",
      size: 3_200,
    });
    mockSaveAsync.mockResolvedValueOnce({
      uri: "file:///cache/converted.jpg",
      width: 1600,
      height: 1200,
    });

    const normalized = await normalizeSelectedMedia({
      id: "asset-heic",
      uri: "file:///tmp/IMG_0001.HEIC",
      filename: "IMG_0001.HEIC",
      mediaType: "image" as SelectedMedia["mediaType"],
      width: 1600,
      height: 1200,
      duration: null,
      fileSize: 5_000,
    });

    expect(mockManipulate).toHaveBeenCalledWith("file:///tmp/IMG_0001.HEIC");
    expect(mockSaveAsync).toHaveBeenCalledWith({
      compress: 0.9,
      format: "jpeg",
    });
    expect(normalized).toMatchObject({
      uri: "file:///cache/converted.jpg",
      filename: "IMG_0001.jpg",
      fileSize: 3_200,
    });

    const payload = buildSelectedMediaPayload(normalized);
    expect(payload.mimeType).toBe("image/jpeg");
    expect(payload.sizeBytes).toBe(3_200);
  });
});
