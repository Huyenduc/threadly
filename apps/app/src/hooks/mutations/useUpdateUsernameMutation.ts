import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUsername } from "@/api/users";
import { QUERY_KEYS } from "@/constants/queryKeys";
import type { User } from "@/types/auth";

export function useUpdateUsernameMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUsername,
    onSuccess: (user) => {
      queryClient.setQueriesData<User>(
        { queryKey: QUERY_KEYS.AUTH.CURRENT_USER },
        user,
      );
    },
  });
}
