import { apiClient } from "@/libs/axios";
import type { User } from "@/types/auth";

export async function bootstrapCurrentUser() {
  const response = await apiClient.post<User>("/auth/bootstrap");
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get<User>("/auth/user");
  return response.data;
}
