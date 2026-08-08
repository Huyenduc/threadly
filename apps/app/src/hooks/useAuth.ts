import { authStateAtom, authUserAtom, type AuthUser } from "@/state/global";
import { useAtomValue, useSetAtom } from "jotai";
import { RESET } from "jotai/utils";
import { useCallback } from "react";

export const useAuth = () => {
  const auth = useAtomValue(authStateAtom);
  const setAuthUser = useSetAtom(authUserAtom);

  const signIn = useCallback(
    async (user: AuthUser) => {
      await setAuthUser(user);
    },
    [setAuthUser],
  );

  const signOut = useCallback(async () => {
    await setAuthUser(RESET);
  }, [setAuthUser]);

  return {
    user: auth.user,
    isSignedIn: Boolean(auth.user),
    isLoading: auth.isLoading,
    error: auth.error,
    signIn,
    signOut,
  };
};
