import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeOnboarding } from "@/api/users";
import { QUERY_KEYS } from "@/constants/queryKeys";
import type { User } from "@/types/auth";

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
