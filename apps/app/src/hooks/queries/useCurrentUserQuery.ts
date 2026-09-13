import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { bootstrapCurrentUser } from "@/api/auth";
import { QUERY_KEYS } from "@/constants/queryKeys";

export function useCurrentUserQuery(firebaseUid: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.AUTH.currentUser(firebaseUid),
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
