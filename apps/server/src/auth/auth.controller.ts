import { Controller, Get, Post } from "@nestjs/common";
import type { DecodedIdToken } from "firebase-admin/auth";
import { AllowUnprovisioned } from "./allow-unprovisioned.decorator";
import { AuthService } from "./auth.service";
import { CurrentFirebaseUser } from "./current-firebase-user.decorator";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("bootstrap")
  @AllowUnprovisioned()
  bootstrap(@CurrentFirebaseUser() firebaseUser: DecodedIdToken) {
    return this.authService.bootstrap(firebaseUser);
  }

  @Get("user")
  getCurrentUser(@CurrentFirebaseUser() firebaseUser: DecodedIdToken) {
    return this.authService.getCurrentUser(firebaseUser.uid);
  }
}
