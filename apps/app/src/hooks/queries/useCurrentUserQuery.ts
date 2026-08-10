import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { bootstrapCurrentUser } from "@/api/auth";

export const currentUserQueryKey = (firebaseUid: string | null) =>
  ["auth", "current-user", firebaseUid] as const;

export function useCurrentUserQuery(firebaseUid: string | null) {
  return useQuery({
    queryKey: currentUserQueryKey(firebaseUid),
    queryFn: bootstrapCurrentUser,
    enabled: firebaseUid !== null,
    staleTime: 0,
    refetchOnMount: "always",
    retry: (failureCount, error) => {
      if (
        axios.isAxiosError(error) &&
        (error.response?.status === 401 || error.response?.status === 403)
      ) {
        return false;
      }

      return failureCount < 2;
    },
  });
}
