import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaClient, UserStatus } from "@threadly/db";
import { ALLOW_UNPROVISIONED_KEY, PUBLIC_ROUTE_KEY } from "./auth.constants";
import type { AuthenticatedRequest } from "./authenticated-request";

@Injectable()
export class AppUserGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaClient,
  ) {}

  async canActivate(context: ExecutionContext) {
    const metadataTargets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      PUBLIC_ROUTE_KEY,
      metadataTargets,
    );
    const allowUnprovisioned = this.reflector.getAllAndOverride<boolean>(
      ALLOW_UNPROVISIONED_KEY,
      metadataTargets,
    );

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.firebaseUser) {
      throw new UnauthorizedException("Firebase authentication is required");
    }

    if (allowUnprovisioned) {
      return true;
    }

    const appUser = await this.prisma.user.findUnique({
      where: { firebaseUid: request.firebaseUser.uid },
      select: {
        id: true,
        role: true,
        status: true,
        deletedAt: true,
      },
    });

    if (!appUser) {
      throw new ForbiddenException("The user not found");
    }

    if (appUser.deletedAt || appUser.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException("The user is not active");
    }

    request.appUser = { id: appUser.id, role: appUser.role };
    return true;
  }
}
