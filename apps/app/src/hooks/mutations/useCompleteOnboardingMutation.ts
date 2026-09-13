import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/api/auth";
import { completeOnboarding } from "@/api/users";
import { QUERY_KEYS } from "@/constants/queryKeys";

export function useCompleteOnboardingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeOnboarding,
    onSuccess: (user) => {
      queryClient.setQueriesData<User>(
        { queryKey: QUERY_KEYS.AUTH.CURRENT_USER },
        user,
      );
    },
  });
}
