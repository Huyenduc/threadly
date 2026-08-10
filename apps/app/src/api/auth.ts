import { apiClient } from "@/libs/axios";

export type UserStatus = "ACTIVE" | "DEACTIVATED" | "BANNED";
export type UserRole = "ADMIN" | "USER";
export type Gender = "MALE" | "FEMALE" | "OTHER";

export type AppUser = {
  id: string;
  email: string | null;
  firebaseUid: string;
  username: string;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  profile: {
    id: string;
    userId: string;
    name: string | null;
    bio: string | null;
    avatarUrl: string | null;
    coverUrl: string | null;
    birthday: string | null;
    gender: Gender | null;
    createdAt: string;
    updatedAt: string;
  } | null;
  settings: {
    id: string;
    userId: string;
    allowMentions: boolean;
    allowReplies: boolean;
    pushNotifications: boolean;
    language: string | null;
    createdAt: string;
    updatedAt: string;
  } | null;
};

export async function bootstrapCurrentUser() {
  const response = await apiClient.post<AppUser>("/auth/bootstrap");
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get<AppUser>("/auth/user");
  return response.data;
}
