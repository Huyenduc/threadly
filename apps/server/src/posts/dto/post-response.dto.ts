import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  PostMediaStatus,
  PostMediaType,
  PostStatus,
  PostVisibility,
} from "@threadly/db";

class PostAuthorProfileResponseDto {
  @ApiPropertyOptional({ nullable: true })
  name!: string | null;

  @ApiPropertyOptional({ format: "uri", nullable: true })
  avatarUrl!: string | null;
}

class PostAuthorResponseDto {
  @ApiProperty({ format: "uuid" })
  id!: string;

  @ApiPropertyOptional({ nullable: true })
  username!: string | null;

  @ApiPropertyOptional({ type: PostAuthorProfileResponseDto, nullable: true })
  profile!: PostAuthorProfileResponseDto | null;
}

class PostMediaResponseDto {
  @ApiProperty({ format: "uuid" })
  id!: string;

  @ApiProperty({ enum: PostMediaType })
  type!: PostMediaType;

  @ApiProperty({ enum: PostMediaStatus })
  status!: PostMediaStatus;

  @ApiPropertyOptional({ nullable: true })
  originalFilename!: string | null;

  @ApiProperty()
  mimeType!: string;

  @ApiProperty()
  sizeBytes!: number;

  @ApiPropertyOptional({ nullable: true })
  width!: number | null;

  @ApiPropertyOptional({ nullable: true })
  height!: number | null;

  @ApiPropertyOptional({ nullable: true })
  durationMs!: number | null;

  @ApiProperty()
  sortOrder!: number;

  @ApiPropertyOptional({ format: "uri", nullable: true })
  url!: string | null;
}

export class PostResponseDto {
  @ApiProperty({ format: "uuid" })
  id!: string;

  @ApiPropertyOptional({ nullable: true })
  content!: string | null;

  @ApiProperty({ enum: PostStatus })
  status!: PostStatus;

  @ApiProperty({ enum: PostVisibility })
  visibility!: PostVisibility;

  @ApiPropertyOptional({ format: "date-time", nullable: true })
  publishedAt!: Date | null;

  @ApiProperty({ format: "date-time" })
  createdAt!: Date;

  @ApiProperty({ type: PostAuthorResponseDto })
  author!: PostAuthorResponseDto;

  @ApiProperty({ type: [PostMediaResponseDto] })
  media!: PostMediaResponseDto[];
}

export class PostFeedResponseDto {
  @ApiProperty({ type: [PostResponseDto] })
  items!: PostResponseDto[];

  @ApiPropertyOptional({ format: "uuid", nullable: true })
  nextCursor!: string | null;
}
