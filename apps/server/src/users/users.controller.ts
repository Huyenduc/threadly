import { Body, Controller, Get, Patch, Query } from "@nestjs/common";
import type { DecodedIdToken } from "firebase-admin/auth";
import { CurrentFirebaseUser } from "../auth/current-firebase-user.decorator";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get("username/availability")
  checkUsernameAvailability(@Query("username") username: string) {
    return this.usersService.checkUsernameAvailability(username);
  }

  @Patch("me/username")
  updateMyUsername(
    @CurrentFirebaseUser() firebaseUser: DecodedIdToken,
    @Body() body: { username?: unknown },
  ) {
    return this.usersService.updateUsername(firebaseUser.uid, body.username);
  }

  @Patch("me/onboarding")
  completeMyOnboarding(
    @CurrentFirebaseUser() firebaseUser: DecodedIdToken,
    @Body() body: unknown,
  ) {
    return this.usersService.completeOnboarding(firebaseUser.uid, body);
  }
}
