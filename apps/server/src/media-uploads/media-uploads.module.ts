import { Module } from "@nestjs/common";
import { StorageModule } from "../storage/storage.module";
import { MediaUploadsController } from "./media-uploads.controller";
import { MediaUploadsService } from "./media-uploads.service";

@Module({
  imports: [StorageModule],
  controllers: [MediaUploadsController],
  providers: [MediaUploadsService],
  exports: [MediaUploadsService],
})
export class MediaUploadsModule {}
