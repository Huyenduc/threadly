import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@threadly/db";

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
}
