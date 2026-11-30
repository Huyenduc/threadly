import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SelectedMedia } from "@/components/MediaPicker/type";
import {
  buildSelectedMediaPayload,
  createClientRequestId,
  IMAGE_MAX_BYTES,
  type MediaValidationError,
  toPostMediaType,
  VIDEO_MAX_BYTES,
} from "./postMedia";

const mockFileRegistry = new Map<string, { type: string; size: number }>();

vi.mock("expo-crypto", () => ({
  randomUUID: vi.fn(() => "00000000-0000-4000-8000-000000000001"),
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
});

describe("toPostMediaType", () => {
  it("converts asset kinds to backend enum values", () => {
    expect(toPostMediaType("image")).toBe("IMAGE");
    expect(toPostMediaType("video")).toBe("VIDEO");
  });
});

describe("createClientRequestId", () => {
  it("returns a UUID from expo-crypto", () => {
    expect(createClientRequestId()).toBe(
      "00000000-0000-4000-8000-000000000001",
    );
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

  it("prefers the picker file size when available", () => {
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

    expect(payload.sizeBytes).toBe(1_024);
    expect(payload.mimeType).toBe("image/jpeg");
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
