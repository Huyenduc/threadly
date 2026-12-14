import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListPartsCommand,
  PutObjectCommand,
  type S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import { R2_CLIENT } from "./r2.client";
import { storageConfig } from "./storage.config";

export type UploadedPart = {
  partNumber: number;
  etag: string;
  size: number;
};

export type PresignedUrlResult = {
  url: string;
  expiresAt: Date;
};

export type ObjectMetadata = {
  contentLength: number | undefined;
  contentType: string | undefined;
  etag: string | undefined;
};

@Injectable()
export class R2Service {
  constructor(
    @Inject(R2_CLIENT) private readonly client: S3Client,
    @Inject(storageConfig.KEY)
    private readonly config: ConfigType<typeof storageConfig>,
  ) {}

  async createPutUrl(
    key: string,
    contentType: string,
    expiresInSeconds = this.config.presignedUrlExpiresInSeconds,
  ): Promise<PresignedUrlResult> {
    const url = await getSignedUrl(
      this.client,
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        ContentType: contentType,
        IfNoneMatch: "*",
      }),
      { expiresIn: expiresInSeconds },
    );

    return this.toPresignedUrlResult(url, expiresInSeconds);
  }

  async headObject(key: string): Promise<ObjectMetadata | null> {
    try {
      const object = await this.client.send(
        new HeadObjectCommand({ Bucket: this.config.bucket, Key: key }),
      );

      return {
        contentLength: object.ContentLength,
        contentType: object.ContentType,
        etag: object.ETag,
      };
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return null;
      }

      throw error;
    }
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }),
    );
  }

  async copyObject(sourceKey: string, destinationKey: string): Promise<void> {
    const encodedSourceKey = sourceKey
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    await this.client.send(
      new CopyObjectCommand({
        Bucket: this.config.bucket,
        CopySource: `${this.config.bucket}/${encodedSourceKey}`,
        Key: destinationKey,
      }),
    );
  }

  async createMultipartUpload(key: string, contentType: string) {
    const result = await this.client.send(
      new CreateMultipartUploadCommand({
        Bucket: this.config.bucket,
        Key: key,
        ContentType: contentType,
      }),
    );

    if (!result.UploadId) {
      throw new Error("Cloudflare R2 did not return a multipart upload ID");
    }

    return { uploadId: result.UploadId };
  }

  async createUploadPartUrl(
    key: string,
    uploadId: string,
    partNumber: number,
    expiresInSeconds = this.config.presignedUrlExpiresInSeconds,
  ): Promise<PresignedUrlResult> {
    const url = await getSignedUrl(
      this.client,
      new UploadPartCommand({
        Bucket: this.config.bucket,
        Key: key,
        UploadId: uploadId,
        PartNumber: partNumber,
      }),
      { expiresIn: expiresInSeconds },
    );

    return this.toPresignedUrlResult(url, expiresInSeconds);
  }

  async listUploadedParts(
    key: string,
    uploadId: string,
  ): Promise<UploadedPart[]> {
    const parts: UploadedPart[] = [];
    let partNumberMarker: string | undefined;

    do {
      const result = await this.client.send(
        new ListPartsCommand({
          Bucket: this.config.bucket,
          Key: key,
          UploadId: uploadId,
          PartNumberMarker: partNumberMarker,
        }),
      );

      for (const part of result.Parts ?? []) {
        if (part.PartNumber === undefined || !part.ETag) {
          continue;
        }

        parts.push({
          partNumber: part.PartNumber,
          etag: part.ETag,
          size: part.Size ?? 0,
        });
      }

      partNumberMarker = result.IsTruncated
        ? result.NextPartNumberMarker
        : undefined;
    } while (partNumberMarker);

    return parts.sort((first, second) => first.partNumber - second.partNumber);
  }

  async completeMultipartUpload(
    key: string,
    uploadId: string,
    parts: Pick<UploadedPart, "partNumber" | "etag">[],
  ) {
    const result = await this.client.send(
      new CompleteMultipartUploadCommand({
        Bucket: this.config.bucket,
        Key: key,
        UploadId: uploadId,
        MultipartUpload: {
          Parts: [...parts]
            .sort((first, second) => first.partNumber - second.partNumber)
            .map((part) => ({
              ETag: part.etag,
              PartNumber: part.partNumber,
            })),
        },
      }),
    );

    return { etag: result.ETag };
  }

  async abortMultipartUpload(key: string, uploadId: string): Promise<void> {
    await this.client.send(
      new AbortMultipartUploadCommand({
        Bucket: this.config.bucket,
        Key: key,
        UploadId: uploadId,
      }),
    );
  }

  getPublicUrl(key: string): string {
    const encodedKey = key
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");

    return `${this.config.publicBaseUrl.replace(/\/$/, "")}/${encodedKey}`;
  }

  private toPresignedUrlResult(
    url: string,
    expiresInSeconds: number,
  ): PresignedUrlResult {
    return {
      url,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  private isNotFoundError(error: unknown): boolean {
    if (typeof error !== "object" || error === null) {
      return false;
    }

    const candidate = error as {
      name?: string;
      $metadata?: { httpStatusCode?: number };
    };

    return (
      candidate.name === "NotFound" ||
      candidate.name === "NoSuchKey" ||
      candidate.$metadata?.httpStatusCode === 404
    );
  }
}
