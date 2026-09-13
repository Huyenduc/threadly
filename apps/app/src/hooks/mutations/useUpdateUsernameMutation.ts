import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/api/auth";
import { updateUsername } from "@/api/users";
import { QUERY_KEYS } from "@/constants/queryKeys";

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
