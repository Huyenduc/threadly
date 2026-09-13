import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { PrismaClient } from "@threadly/db";

const USERNAME_PATTERN = /^(?!.*\.\.)[a-z0-9_][a-z0-9._]{3,28}[a-z0-9_]$/;

const userRelations = {
  profile: true,
  settings: true,
} as const;

function normalizeUsername(value: unknown) {
  if (typeof value !== "string") {
    throw new BadRequestException("Username is required");
  }

  const username = value.trim().toLowerCase();
  if (!USERNAME_PATTERN.test(username)) {
    throw new BadRequestException(
      "Username must be 5-30 characters, contain only letters, numbers, periods, or underscores, and cannot start or end with a period or contain consecutive periods",
    );
  }

  return username;
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaClient) {}

  findAll() {
    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        profile: true,
        settings: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async checkUsernameAvailability(value: unknown) {
    const username = normalizeUsername(value);
    const existingUser = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    return { username, available: existingUser === null };
  }

  async updateUsername(firebaseUid: string, value: unknown) {
    const username = normalizeUsername(value);

    try {
      return await this.prisma.user.update({
        where: { firebaseUid },
        data: { username },
        include: userRelations,
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException("Username is already taken");
      }

      throw error;
    }
  }
}
