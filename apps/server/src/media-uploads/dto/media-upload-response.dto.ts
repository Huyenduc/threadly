import { ApiProperty } from "@nestjs/swagger";
import { MediaUploadStatus, MediaUploadType } from "@threadly/db";

class UploadHeadersDto {
  @ApiProperty({ required: false, example: "image/jpeg" })
  "Content-Type"?: string;

  @ApiProperty({ required: false, example: "*" })
  "If-None-Match"?: string;
}

export class InitiateSingleUploadResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ format: "uuid" })
  mediaId!: string;

  @ApiProperty({ enum: MediaUploadType, example: MediaUploadType.SINGLE })
  type!: typeof MediaUploadType.SINGLE;

  @ApiProperty({ format: "uri" })
  uploadUrl!: string;

  @ApiProperty({ format: "date-time" })
  expiresAt!: Date;

  @ApiProperty({ type: UploadHeadersDto })
  requiredHeaders!: UploadHeadersDto;
}

export class InitiateMultipartUploadResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ format: "uuid" })
  mediaId!: string;

  @ApiProperty({ enum: MediaUploadType, example: MediaUploadType.MULTIPART })
  type!: typeof MediaUploadType.MULTIPART;

  @ApiProperty({ example: 10_485_760 })
  partSizeBytes!: number;

  @ApiProperty({ example: 12 })
  totalParts!: number;

  @ApiProperty({ format: "date-time" })
  expiresAt!: Date;
}

export class UploadPartUrlResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ example: 1 })
  partNumber!: number;

  @ApiProperty({ format: "uri" })
  uploadUrl!: string;

  @ApiProperty({ format: "date-time" })
  expiresAt!: Date;

  @ApiProperty({ type: UploadHeadersDto })
  requiredHeaders!: UploadHeadersDto;
}

export class UploadedPartResponseDto {
  @ApiProperty({ example: 1 })
  partNumber!: number;

  @ApiProperty({ example: '"bce6bf66aeb76e64d3b674595cbcc406"' })
  etag!: string;

  @ApiProperty({ example: 10_485_760 })
  size!: number;
}

export class ListUploadedPartsResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ example: 12 })
  totalParts!: number;

  @ApiProperty({ type: [UploadedPartResponseDto] })
  parts!: UploadedPartResponseDto[];
}

export class CompleteMediaUploadResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ format: "uuid" })
  mediaId!: string;

  @ApiProperty({
    enum: MediaUploadStatus,
    example: MediaUploadStatus.COMPLETED,
  })
  status!: typeof MediaUploadStatus.COMPLETED;

  @ApiProperty({ nullable: true })
  etag!: string | null;

  @ApiProperty({ format: "uri" })
  url!: string;
}

export class AbortMediaUploadResponseDto {
  @ApiProperty({ format: "uuid" })
  uploadId!: string;

  @ApiProperty({ enum: MediaUploadStatus, example: MediaUploadStatus.ABORTED })
  status!: typeof MediaUploadStatus.ABORTED;
}
