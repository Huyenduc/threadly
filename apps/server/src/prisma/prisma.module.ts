import { Global, Module, type OnApplicationShutdown } from "@nestjs/common";
import { PrismaClient, prisma } from "@threadly/db";

@Global()
@Module({
  providers: [
    {
      provide: PrismaClient,
      useValue: prisma,
    },
  ],
  exports: [PrismaClient],
})
export class PrismaModule implements OnApplicationShutdown {
  async onApplicationShutdown() {
    await prisma.$disconnect();
  }
}
