import { apiClient } from "@/libs/axios";
import type {
  CreatePostInput,
  CreatePostMediaInput,
  InitiateMediaUploadResponse,
  ListUploadedPartsResponse,
  PostFeedResponse,
  PostResponse,
  UploadPartUrlResponse,
} from "@/types/posts";

export async function getPosts(params?: {
  cursor?: string;
  limit?: number;
}): Promise<PostFeedResponse> {
  const response = await apiClient.get<PostFeedResponse>("/posts", { params });
  return response.data;
}

export async function createPost(
  input: CreatePostInput,
): Promise<PostResponse> {
  const response = await apiClient.post<PostResponse>("/posts", input);
  return response.data;
}

export async function initiateMediaUpload(
  input: CreatePostMediaInput,
): Promise<InitiateMediaUploadResponse> {
  const response = await apiClient.post<InitiateMediaUploadResponse>(
    "/media-uploads/initiate",
    input,
  );
  return response.data;
}

export async function deleteTempMedia(mediaId: string): Promise<void> {
  await apiClient.delete(`/media-uploads/media/${mediaId}`);
}

export async function deleteTempMediaBatch(mediaIds: string[]): Promise<void> {
  if (mediaIds.length === 0) {
    return;
  }
  await apiClient.delete("/media-uploads/media", { data: { mediaIds } });
}

export async function createUploadPartUrl(
  uploadId: string,
  partNumber: number,
): Promise<UploadPartUrlResponse> {
  const response = await apiClient.post<UploadPartUrlResponse>(
    `/media-uploads/${uploadId}/parts/${partNumber}/url`,
  );
  return response.data;
}

export async function listUploadedParts(
  uploadId: string,
): Promise<ListUploadedPartsResponse> {
  const response = await apiClient.get<ListUploadedPartsResponse>(
    `/media-uploads/${uploadId}/parts`,
  );
  return response.data;
}

export async function completeMediaUpload(uploadId: string): Promise<void> {
  await apiClient.post(`/media-uploads/${uploadId}/complete`);
}
