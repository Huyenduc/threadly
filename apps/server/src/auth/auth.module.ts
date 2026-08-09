import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { FirebaseModule } from "../firebase/firebase.module";
import { AppUserGuard } from "./app-user.guard";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { FirebaseAuthGuard } from "./firebase-auth.guard";

@Module({
  imports: [FirebaseModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: APP_GUARD,
      useClass: FirebaseAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AppUserGuard,
    },
  ],
})
export class AuthModule {}
