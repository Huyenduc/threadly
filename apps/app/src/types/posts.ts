import type { User, UserProfile } from "@/types/auth";

export type PostVisibility = "PUBLIC" | "FOLLOWERS" | "PRIVATE";
export type PostMediaType = "IMAGE" | "VIDEO";

type PostMediaBase = {
  type: PostMediaType;
  mimeType: string;
  sizeBytes: number;
};

export type CreatePostMediaInput = PostMediaBase & {
  originalFilename?: string;
  width?: number;
  height?: number;
  durationMs?: number | null;
};

export type CreatePostInput = {
  clientRequestId: string;
  content?: string;
  visibility?: PostVisibility;
  mediaIds: string[];
};

export type PostMediaResponse = PostMediaBase & {
  id: string;
  status: string;
  originalFilename: string | null;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  sortOrder: number;
  url: string | null;
};

export type PostAuthor = Pick<User, "id" | "username"> & {
  profile: Pick<UserProfile, "name" | "avatarUrl"> | null;
};

export type PostResponse = {
  id: string;
  content: string | null;
  status: string;
  visibility: PostVisibility;
  publishedAt: string | null;
  createdAt: string;
  author: PostAuthor;
  media: PostMediaResponse[];
};

export type PostFeedResponse = {
  items: PostResponse[];
  nextCursor: string | null;
};

export type PresignedUploadTarget = {
  uploadId: string;
  uploadUrl: string;
  expiresAt: string;
  requiredHeaders: Record<string, string>;
};

export type InitiateSingleUploadResponse = PresignedUploadTarget & {
  mediaId: string;
  type: "SINGLE";
};

export type InitiateMultipartUploadResponse = {
  uploadId: string;
  mediaId: string;
  type: "MULTIPART";
  partSizeBytes: number;
  totalParts: number;
  expiresAt: string;
};

export type InitiateMediaUploadResponse =
  | InitiateSingleUploadResponse
  | InitiateMultipartUploadResponse;

export type UploadPartUrlResponse = PresignedUploadTarget & {
  partNumber: number;
};

export type UploadedPart = {
  partNumber: number;
  etag: string;
  size: number;
};

export type ListUploadedPartsResponse = {
  uploadId: string;
  totalParts: number;
  parts: UploadedPart[];
};
