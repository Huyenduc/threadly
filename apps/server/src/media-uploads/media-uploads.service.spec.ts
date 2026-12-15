import { Test, TestingModule } from "@nestjs/testing";
import { MediaUploadsService } from "./media-uploads.service";

describe("MediaUploadsService", () => {
  let service: MediaUploadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MediaUploadsService],
    }).compile();

    service = module.get<MediaUploadsService>(MediaUploadsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
