import {
  authUserAtom,
  authUserLoadableAtom,
  type AuthUser,
} from "@/state/global";
import { useAtomValue, useSetAtom } from "jotai";
import { RESET } from "jotai/utils";
import { useCallback } from "react";

export const useAuth = () => {
  const auth = useAtomValue(authUserLoadableAtom);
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

  const user = auth.state === "hasData" ? auth.data : null;

  return {
    user,
    isSignedIn: Boolean(user),
    isLoading: auth.state === "loading",
    error: auth.state === "hasError" ? auth.error : null,
    signIn,
    signOut,
  };
};
