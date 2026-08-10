import type { DecodedIdToken } from "firebase-admin/auth";

export type AuthenticatedRequest = {
  headers: {
    authorization?: string;
  };
  firebaseUser?: DecodedIdToken;
  appUser?: {
    id: string;
    role: "ADMIN" | "USER";
  };
};
