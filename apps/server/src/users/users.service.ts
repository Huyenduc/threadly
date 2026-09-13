import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { PrismaClient } from "@threadly/db";
import type { ZodType } from "zod";
import {
  completeOnboardingSchema,
  usernameSchema,
} from "./schemas/user.schema";

const userRelations = {
  profile: true,
  settings: true,
} as const;

function parseSchema<T>(schema: ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new BadRequestException(
      result.error.issues[0]?.message ?? "Invalid request",
    );
  }

  return result.data;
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
    const username = parseSchema(usernameSchema, value);
    const existingUser = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    return { username, available: existingUser === null };
  }

  async updateUsername(firebaseUid: string, value: unknown) {
    const username = parseSchema(usernameSchema, value);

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

  async completeOnboarding(firebaseUid: string, value: unknown) {
    const { username, birthday } = parseSchema(completeOnboardingSchema, value);

    try {
      return await this.prisma.user.update({
        where: { firebaseUid },
        data: {
          username,
          profile: {
            upsert: {
              create: { birthday },
              update: { birthday },
            },
          },
        },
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
