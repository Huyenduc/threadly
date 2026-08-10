import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaClient, UserStatus } from "@threadly/db";
import type { DecodedIdToken } from "firebase-admin/auth";

const userRelations = {
  profile: true,
  settings: true,
} as const;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaClient) {}

  async bootstrap(firebaseUser: DecodedIdToken) {
    const user = await this.prisma.user.upsert({
      where: { firebaseUid: firebaseUser.uid },
      update: firebaseUser.email ? { email: firebaseUser.email } : {},
      create: {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email ?? null,
        username: `user_${firebaseUser.uid}`,
        profile: {
          create: {
            name: firebaseUser.name,
            avatarUrl: firebaseUser.picture,
          },
        },
        settings: { create: {} },
      },
      include: userRelations,
    });

    if (user.deletedAt || user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException("The user account is not active");
    }

    return user;
  }

  async getCurrentUser(firebaseUid: string) {
    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
      include: userRelations,
    });

    if (!user) {
      throw new NotFoundException("The user account has not been provisioned");
    }

    return user;
  }
}
