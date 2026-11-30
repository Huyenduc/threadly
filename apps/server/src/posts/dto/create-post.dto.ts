import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PostMediaType, PostVisibility } from "@threadly/db";
import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { VIDEO_MAX_BYTES } from "../../media-uploads/media-upload.constants";

const SUPPORTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
] as const;

export class CreatePostMediaDto {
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

export class CreatePostDto {
  @ApiProperty({
    format: "uuid",
    description: "Client-generated idempotency key",
  })
  @IsUUID()
  clientRequestId!: string;

  @ApiPropertyOptional({ maxLength: 500 })
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim() || undefined : value,
  )
  @IsOptional()
  @IsString()
  @MaxLength(500)
  content?: string;

  @ApiPropertyOptional({ enum: PostVisibility, default: PostVisibility.PUBLIC })
  @IsOptional()
  @IsEnum(PostVisibility)
  visibility: PostVisibility = PostVisibility.PUBLIC;

  @ApiPropertyOptional({
    type: [CreatePostMediaDto],
    maxItems: 10,
    default: [],
  })
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => CreatePostMediaDto)
  media: CreatePostMediaDto[] = [];
}
