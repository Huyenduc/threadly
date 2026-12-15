import { apiClient } from "@/libs/axios";
import type { User } from "@/types/auth";
import type {
  CompleteOnboardingInput,
  UsernameAvailability,
} from "@/types/users";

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
