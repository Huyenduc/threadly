import { atom } from "jotai";
import { loadable } from "jotai/utils";

import type { LanguageCode } from "@/i18n";
import { atomWithMMKV } from "@/libs/mmkv";
import { atomWithSecureStore } from "@/libs/secureStore";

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

export const authUserLoadableAtom = loadable(authUserAtom);

export const isLoginAtom = atom((get) => {
  const auth = get(authUserLoadableAtom);
  return auth.state === "hasData" && Boolean(auth.data);
});

export const languageAtom = atomWithMMKV<LanguageCode>("language", "en");
