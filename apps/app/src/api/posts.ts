import { apiClient } from "@/libs/axios";
import type {
  CreatePostInput,
  InitiateMediaUploadResponse,
  ListUploadedPartsResponse,
  PostResponse,
  UploadPartUrlResponse,
} from "@/types/posts";

export async function createDraftPost(
  input: CreatePostInput,
): Promise<PostResponse> {
  const response = await apiClient.post<PostResponse>("/posts", input);
  return response.data;
}

export async function publishPost(postId: string): Promise<PostResponse> {
  const response = await apiClient.post<PostResponse>(
    `/posts/${postId}/publish`,
  );
  return response.data;
}

export async function initiateMediaUpload(mediaId: string) {
  const response = await apiClient.post<InitiateMediaUploadResponse>(
    `/media-uploads/${mediaId}/initiate`,
  );
  return response.data;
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
