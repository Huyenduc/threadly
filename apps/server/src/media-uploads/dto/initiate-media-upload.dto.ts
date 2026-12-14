import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PostMediaType } from "@threadly/db";
import { Transform } from "class-transformer";
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import {
  MEDIA_MIME_EXTENSIONS,
  VIDEO_MAX_BYTES,
} from "../media-upload.constants";

const SUPPORTED_MIME_TYPES = Object.keys(MEDIA_MIME_EXTENSIONS);

export class InitiateMediaUploadDto {
  @ApiProperty({ enum: PostMediaType })
  @IsEnum(PostMediaType)
  type!: PostMediaType;

  @ApiPropertyOptional({ example: "holiday.jpg", maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  originalFilename?: string;

  @ApiProperty({ example: "image/jpeg" })
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @IsIn(SUPPORTED_MIME_TYPES)
  mimeType!: string;

  @ApiProperty({ example: 2_481_920 })
  @IsInt()
  @Min(1)
  @Max(VIDEO_MAX_BYTES)
  sizeBytes!: number;

  @ApiPropertyOptional({ example: 1920 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(32_768)
  width?: number;

  @ApiPropertyOptional({ example: 1080 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(32_768)
  height?: number;

  @ApiPropertyOptional({ example: 15_000, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationMs?: number | null;
}
