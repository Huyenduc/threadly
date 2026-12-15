import { Module } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import { ConfigModule } from "@nestjs/config";
import { createR2Client, R2_CLIENT } from "./r2.client";
import { R2Service } from "./r2.service";
import { storageConfig } from "./storage.config";

@Module({
  imports: [ConfigModule.forFeature(storageConfig)],
  providers: [
    {
      provide: R2_CLIENT,
      inject: [storageConfig.KEY],
      useFactory: (config: ConfigType<typeof storageConfig>) =>
        createR2Client(config),
    },
    R2Service,
  ],
  exports: [R2Service],
})
export class StorageModule {}
