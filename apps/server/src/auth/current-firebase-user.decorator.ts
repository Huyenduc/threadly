import { type ExecutionContext, createParamDecorator } from "@nestjs/common";
import type { DecodedIdToken } from "firebase-admin/auth";
import type { AuthenticatedRequest } from "./authenticated-request";

export const CurrentFirebaseUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): DecodedIdToken => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.firebaseUser) {
      throw new Error("Firebase user is unavailable on an authenticated route");
    }

    return request.firebaseUser;
  },
);
