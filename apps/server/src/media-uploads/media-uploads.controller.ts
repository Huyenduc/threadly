import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from "@nestjs/common";
import {
  ApiCreatedResponse,
  ApiExtraModels,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import {
  CurrentAppUser,
  type CurrentAppUserValue,
} from "../auth/current-app-user.decorator";
import { DeleteTempMediaBatchDto } from "./dto/delete-temp-media.dto";
import { InitiateMediaUploadDto } from "./dto/initiate-media-upload.dto";
import {
  MediaIdParamsDto,
  UploadIdParamsDto,
  UploadPartParamsDto,
} from "./dto/media-upload-params.dto";
import {
  AbortMediaUploadResponseDto,
  CompleteMediaUploadResponseDto,
  InitiateMultipartUploadResponseDto,
  InitiateSingleUploadResponseDto,
  ListUploadedPartsResponseDto,
  UploadPartUrlResponseDto,
} from "./dto/media-upload-response.dto";
import { MediaUploadsService } from "./media-uploads.service";

@ApiTags("Media uploads")
@ApiExtraModels(
  InitiateSingleUploadResponseDto,
  InitiateMultipartUploadResponseDto,
)
@Controller("media-uploads")
export class MediaUploadsController {
  constructor(private readonly mediaUploadsService: MediaUploadsService) {}

  @Post("initiate")
  @ApiOperation({
    summary: "Create a temporary media record and initiate upload",
  })
  @ApiCreatedResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(InitiateSingleUploadResponseDto) },
        { $ref: getSchemaPath(InitiateMultipartUploadResponseDto) },
      ],
    },
  })
  initiateStandalone(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Body() body: InitiateMediaUploadDto,
  ) {
    return this.mediaUploadsService.initiateStandalone(user.id, body);
  }

  @Post(":mediaId/initiate")
  @ApiOperation({ summary: "Initiate a single or multipart media upload" })
  @ApiCreatedResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(InitiateSingleUploadResponseDto) },
        { $ref: getSchemaPath(InitiateMultipartUploadResponseDto) },
      ],
    },
  })
  initiate(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: MediaIdParamsDto,
  ) {
    return this.mediaUploadsService.initiate(user.id, params.mediaId);
  }

  @Post(":uploadId/parts/:partNumber/url")
  @ApiOperation({ summary: "Create a presigned URL for one multipart chunk" })
  @ApiCreatedResponse({ type: UploadPartUrlResponseDto })
  createPartUrl(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: UploadPartParamsDto,
  ) {
    return this.mediaUploadsService.createPartUrl(
      user.id,
      params.uploadId,
      params.partNumber,
    );
  }

  @Get(":uploadId/parts")
  @ApiOperation({ summary: "List uploaded chunks for multipart resume" })
  @ApiOkResponse({ type: ListUploadedPartsResponseDto })
  listParts(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: UploadIdParamsDto,
  ) {
    return this.mediaUploadsService.listParts(user.id, params.uploadId);
  }

  @Post(":uploadId/complete")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Verify and complete a media upload" })
  @ApiOkResponse({ type: CompleteMediaUploadResponseDto })
  complete(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: UploadIdParamsDto,
  ) {
    return this.mediaUploadsService.complete(user.id, params.uploadId);
  }

  @Delete("media")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete multiple unattached temporary media uploads",
  })
  @ApiNoContentResponse()
  async removeTempMediaBatch(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Body() body: DeleteTempMediaBatchDto,
  ): Promise<void> {
    await this.mediaUploadsService.removeTempMediaBatch(user.id, body.mediaIds);
  }

  @Delete("media/:mediaId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete an unattached temporary media upload" })
  @ApiNoContentResponse()
  async removeTempMedia(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: MediaIdParamsDto,
  ): Promise<void> {
    await this.mediaUploadsService.removeTempMedia(user.id, params.mediaId);
  }

  @Delete(":uploadId")
  @ApiOperation({ summary: "Abort an active media upload" })
  @ApiOkResponse({ type: AbortMediaUploadResponseDto })
  abort(
    @CurrentAppUser() user: CurrentAppUserValue,
    @Param() params: UploadIdParamsDto,
  ) {
    return this.mediaUploadsService.abort(user.id, params.uploadId);
  }
}
