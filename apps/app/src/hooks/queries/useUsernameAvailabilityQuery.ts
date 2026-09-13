import { useQuery } from "@tanstack/react-query";
import { checkUsernameAvailability } from "@/api/users";
import { QUERY_KEYS } from "@/constants/queryKeys";

export function useUsernameAvailabilityQuery({
  username,
  enabled,
}: {
  username: string;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: QUERY_KEYS.USERS.usernameAvailability(username),
    queryFn: () => checkUsernameAvailability(username),
    enabled,
    staleTime: 30_000,
    retry: false,
  });
}
