import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Auth } from "firebase-admin/auth";
import { FIREBASE_AUTH } from "../firebase/firebase.constants";
import { PUBLIC_ROUTE_KEY } from "./auth.constants";
import type { AuthenticatedRequest } from "./authenticated-request";

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(FIREBASE_AUTH) private readonly firebaseAuth: Auth,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      PUBLIC_ROUTE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match?.[1]) {
      throw new UnauthorizedException("A Firebase ID token is required");
    }

    try {
      request.firebaseUser = await this.firebaseAuth.verifyIdToken(
        match[1],
        true,
      );
      return true;
    } catch (error) {
      console.error("Error verifying Firebase ID token:", error);
      throw new UnauthorizedException("The Firebase ID token is invalid");
    }
  }
}
