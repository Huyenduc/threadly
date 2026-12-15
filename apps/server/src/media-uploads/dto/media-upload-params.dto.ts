import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsUUID, Max, Min } from "class-validator";

export class MediaIdParamsDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  mediaId!: string;
}

export class UploadIdParamsDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  uploadId!: string;
}

export class UploadPartParamsDto extends UploadIdParamsDto {
  @ApiProperty({ minimum: 1, maximum: 10_000, example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  partNumber!: number;
}
