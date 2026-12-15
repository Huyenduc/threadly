import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { AuthenticatedRequest } from "./authenticated-request";

export type CurrentAppUserValue = NonNullable<AuthenticatedRequest["appUser"]>;

export const CurrentAppUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentAppUserValue => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.appUser) {
      throw new Error("App user is unavailable on an authenticated route");
    }

    return request.appUser;
  },
);
