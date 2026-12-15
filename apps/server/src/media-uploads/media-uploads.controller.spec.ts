import { Test, TestingModule } from "@nestjs/testing";
import { MediaUploadsController } from "./media-uploads.controller";
import { MediaUploadsService } from "./media-uploads.service";

describe("MediaUploadsController", () => {
  let controller: MediaUploadsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MediaUploadsController],
      providers: [MediaUploadsService],
    }).compile();

    controller = module.get<MediaUploadsController>(MediaUploadsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
