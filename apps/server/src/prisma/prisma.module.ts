import { Global, Module } from "@nestjs/common";
import { PrismaClient } from "@threadly/db";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [
    PrismaService,
    {
      provide: PrismaClient,
      useExisting: PrismaService,
    },
  ],
  exports: [PrismaClient],
})
export class PrismaModule {}
