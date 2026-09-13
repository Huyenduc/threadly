import type { User } from "@/api/auth";
import { apiClient } from "@/libs/axios";

export type UsernameAvailability = {
  username: string;
  available: boolean;
};

export type CompleteOnboardingInput = {
  username: string;
  birthday: string;
};

export async function checkUsernameAvailability(username: string) {
  const response = await apiClient.get<UsernameAvailability>(
    "/users/username/availability",
    { params: { username } },
  );
  return response.data;
}

export async function updateUsername(username: string) {
  const response = await apiClient.patch<User>("/users/me/username", {
    username,
  });
  return response.data;
}

export async function completeOnboarding(input: CompleteOnboardingInput) {
  const response = await apiClient.patch<User>("/users/me/onboarding", input);
  return response.data;
}
