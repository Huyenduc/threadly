import { atomWithSecureStore } from "@/libs/secureStore";
import { atom } from "jotai";
import { loadable } from "jotai/utils";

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
export const isLoginAtom = atom((get) => Boolean(get(authUserAtom)));
