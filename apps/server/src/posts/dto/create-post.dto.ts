import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PostVisibility } from "@threadly/db";
import { Transform } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";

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
    type: [String],
    format: "uuid",
    maxItems: 20,
    default: [],
  })
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(20)
  @IsUUID(undefined, { each: true })
  mediaIds: string[] = [];
}
