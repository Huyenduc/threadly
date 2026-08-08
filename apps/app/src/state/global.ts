import type { LanguageCode } from "@/i18n/config";
import { atomWithMMKV } from "@/libs/mmkv";
import { atomWithSecureStore } from "@/libs/secureStore";
import { atom } from "jotai";
import { unwrap } from "jotai/utils";

export type AuthUser = {
  id: string;
  name: string | null;
  email: string;
  photo: string | null;
};

export const authUserAtom = atomWithSecureStore<AuthUser | null>(
  "auth-user",
  null,
);

const AUTH_LOADING = Symbol("auth-loading");
const unwrappedAuthUserAtom = unwrap(authUserAtom, () => AUTH_LOADING);

export const authStateAtom = atom((get) => {
  try {
    const user = get(unwrappedAuthUserAtom);

    if (user === AUTH_LOADING) {
      return { user: null, isLoading: true, error: null };
    }

    return { user, isLoading: false, error: null };
  } catch (error) {
    return { user: null, isLoading: false, error };
  }
});

export const isLoginAtom = atom((get) => {
  return Boolean(get(authStateAtom).user);
});

export const languageAtom = atomWithMMKV<LanguageCode | null>("language", null);
