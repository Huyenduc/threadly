import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  MediaUploadStatus,
  MediaUploadType,
  PostMediaStatus,
  PostMediaType,
  PostStatus,
  PrismaClient,
} from "@threadly/db";
import {
  type ObjectMetadata,
  R2Service,
  type UploadedPart,
} from "../storage/r2.service";
import type { InitiateMediaUploadDto } from "./dto/initiate-media-upload.dto";
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  MEDIA_MIME_EXTENSIONS,
  MULTIPART_PART_SIZE_BYTES,
  MULTIPART_SESSION_LIFETIME_MS,
  SINGLE_UPLOAD_MAX_BYTES,
  VIDEO_MAX_BYTES,
  VIDEO_MIME_TYPES,
} from "./media-upload.constants";

type OwnedMedia = {
  id: string;
  postId: string | null;
  type: PostMediaType;
  status: PostMediaStatus;
  storageKey: string;
  mimeType: string;
  sizeBytes: bigint;
  upload: {
    id: string;
    type: MediaUploadType;
    status: MediaUploadStatus;
    r2UploadId: string | null;
    partSize: number | null;
    totalParts: number | null;
    expiresAt: Date;
  } | null;
  post: {
    authorId: string;
    status: PostStatus;
    deletedAt: Date | null;
  } | null;
};

type OwnedUpload = {
  id: string;
  type: MediaUploadType;
  status: MediaUploadStatus;
  r2UploadId: string | null;
  partSize: number | null;
  totalParts: number | null;
  expiresAt: Date;
  media: {
    id: string;
    status: PostMediaStatus;
    storageKey: string;
    mimeType: string;
    sizeBytes: bigint;
    etag: string | null;
    post: {
      authorId: string;
      status: PostStatus;
      deletedAt: Date | null;
    } | null;
  };
};

@Injectable()
export class MediaUploadsService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly r2: R2Service,
  ) {}

  async initiateStandalone(userId: string, input: InitiateMediaUploadDto) {
    const sizeBytes = BigInt(input.sizeBytes);
    this.assertMediaPayloadValid(input.type, input.mimeType, sizeBytes);

    const mediaId = randomUUID();
    const extension = MEDIA_MIME_EXTENSIONS[input.mimeType];
    if (!extension) {
      throw new BadRequestException("Media MIME type is not supported");
    }

    const media = await this.prisma.postMedia.create({
      data: {
        id: mediaId,
        ownerId: userId,
        type: input.type,
        storageKey: `temp/${userId}/${mediaId}.${extension}`,
        originalFilename: input.originalFilename,
        mimeType: input.mimeType,
        sizeBytes,
        width: input.width,
        height: input.height,
        durationMs: input.durationMs,
      },
      include: {
        upload: true,
        post: {
          select: { authorId: true, status: true, deletedAt: true },
        },
      },
    });

    return this.initiateForMedia(media);
  }

  async initiate(userId: string, mediaId: string) {
    const media = await this.getOwnedMedia(userId, mediaId);
    return this.initiateForMedia(media);
  }

  private initiateForMedia(media: OwnedMedia) {
    this.assertMediaCanUpload(media);

    const uploadType =
      media.sizeBytes <= BigInt(SINGLE_UPLOAD_MAX_BYTES)
        ? MediaUploadType.SINGLE
        : MediaUploadType.MULTIPART;

    if (media.upload?.status === MediaUploadStatus.COMPLETED) {
      throw new ConflictException("Media upload is already completed");
    }

    if (uploadType === MediaUploadType.SINGLE) {
      return this.initiateSingleUpload(media);
    }

    return this.initiateMultipartUpload(media);
  }

  async createPartUrl(userId: string, uploadId: string, partNumber: number) {
    const upload = await this.getOwnedUpload(userId, uploadId);
    this.assertActiveMultipartUpload(upload);

    if (partNumber > (upload.totalParts ?? 0)) {
      throw new BadRequestException(
        `Part number cannot exceed ${upload.totalParts}`,
      );
    }

    const result = await this.r2.createUploadPartUrl(
      upload.media.storageKey,
      upload.r2UploadId as string,
      partNumber,
    );

    return {
      uploadId: upload.id,
      partNumber,
      uploadUrl: result.url,
      expiresAt: result.expiresAt,
      requiredHeaders: {},
    };
  }

  async listParts(userId: string, uploadId: string) {
    const upload = await this.getOwnedUpload(userId, uploadId);
    this.assertActiveMultipartUpload(upload);

    const parts = await this.r2.listUploadedParts(
      upload.media.storageKey,
      upload.r2UploadId as string,
    );

    return {
      uploadId: upload.id,
      totalParts: upload.totalParts,
      parts,
    };
  }

  async complete(userId: string, uploadId: string) {
    const upload = await this.getOwnedUpload(userId, uploadId);

    if (upload.status === MediaUploadStatus.COMPLETED) {
      return this.completedResponse(upload);
    }

    this.assertUploadStatusIsActive(upload);

    let object = await this.r2.headObject(upload.media.storageKey);

    if (!object) {
      this.assertUploadHasNotExpired(upload);
    }

    if (!object && upload.type === MediaUploadType.SINGLE) {
      throw new BadRequestException("The media file has not been uploaded");
    }

    if (!object && upload.type === MediaUploadType.MULTIPART) {
      object = await this.completeMultipart(upload);
    }

    if (!object) {
      throw new ServiceUnavailableException(
        "The uploaded object could not be verified",
      );
    }

    try {
      this.assertObjectMatchesMedia(upload.media, object);
    } catch (error) {
      await this.rejectUploadedObject(upload);
      throw error;
    }

    await this.prisma.$transaction([
      this.prisma.mediaUpload.update({
        where: { id: upload.id },
        data: {
          status: MediaUploadStatus.COMPLETED,
          completedAt: new Date(),
        },
      }),
      this.prisma.postMedia.update({
        where: { id: upload.media.id },
        data: {
          status: PostMediaStatus.READY,
          etag: object.etag,
        },
      }),
    ]);

    return {
      uploadId: upload.id,
      mediaId: upload.media.id,
      status: MediaUploadStatus.COMPLETED,
      etag: object.etag,
      url: this.r2.getPublicUrl(upload.media.storageKey),
    };
  }

  async abort(userId: string, uploadId: string) {
    const upload = await this.getOwnedUpload(userId, uploadId);

    if (upload.status === MediaUploadStatus.COMPLETED) {
      throw new ConflictException("A completed upload cannot be aborted");
    }

    if (upload.status === MediaUploadStatus.ABORTED) {
      return { uploadId: upload.id, status: MediaUploadStatus.ABORTED };
    }

    if (upload.type === MediaUploadType.MULTIPART && upload.r2UploadId) {
      try {
        await this.r2.abortMultipartUpload(
          upload.media.storageKey,
          upload.r2UploadId,
        );
      } catch (error) {
        if (!this.isMissingMultipartUpload(error)) {
          throw error;
        }
      }
    } else {
      await this.r2.deleteObject(upload.media.storageKey);
    }

    await this.prisma.$transaction([
      this.prisma.mediaUpload.update({
        where: { id: upload.id },
        data: { status: MediaUploadStatus.ABORTED },
      }),
      this.prisma.postMedia.update({
        where: { id: upload.media.id },
        data: { status: PostMediaStatus.PENDING, etag: null },
      }),
    ]);

    return { uploadId: upload.id, status: MediaUploadStatus.ABORTED };
  }

  async removeTempMedia(userId: string, mediaId: string): Promise<void> {
    const media = await this.prisma.postMedia.findFirst({
      where: { id: mediaId, ownerId: userId },
      include: { upload: true },
    });

    if (!media) {
      throw new NotFoundException("Post media was not found");
    }

    if (media.postId !== null) {
      throw new ConflictException("Media is already attached to a post");
    }

    await this.cleanupR2Media(media);
    await this.prisma.postMedia.delete({ where: { id: media.id } });
  }

  async removeTempMediaBatch(
    userId: string,
    mediaIds: string[],
  ): Promise<void> {
    const mediaList = await this.prisma.postMedia.findMany({
      where: {
        id: { in: mediaIds },
        ownerId: userId,
        postId: null,
      },
      include: { upload: true },
    });

    if (mediaList.length === 0) {
      return;
    }

    await Promise.all(mediaList.map((media) => this.cleanupR2Media(media)));

    await this.prisma.postMedia.deleteMany({
      where: {
        id: { in: mediaList.map((media) => media.id) },
        ownerId: userId,
        postId: null,
      },
    });
  }

  private async cleanupR2Media(media: {
    storageKey: string;
    upload: {
      type: MediaUploadType;
      r2UploadId: string | null;
      status: MediaUploadStatus;
    } | null;
  }): Promise<void> {
    if (
      media.upload?.type === MediaUploadType.MULTIPART &&
      media.upload.r2UploadId &&
      media.upload.status !== MediaUploadStatus.COMPLETED &&
      media.upload.status !== MediaUploadStatus.ABORTED
    ) {
      await this.r2
        .abortMultipartUpload(media.storageKey, media.upload.r2UploadId)
        .catch(() => undefined);
      return;
    }

    await this.r2.deleteObject(media.storageKey).catch(() => undefined);
  }

  private async initiateSingleUpload(media: OwnedMedia) {
    if (
      media.upload?.type === MediaUploadType.MULTIPART &&
      media.upload.r2UploadId
    ) {
      await this.abortPreviousMultipartBestEffort(media);
    }

    const presigned = await this.r2.createPutUrl(
      media.storageKey,
      media.mimeType,
    );

    const [upload] = await this.prisma.$transaction([
      this.prisma.mediaUpload.upsert({
        where: { mediaId: media.id },
        create: {
          mediaId: media.id,
          type: MediaUploadType.SINGLE,
          status: MediaUploadStatus.UPLOADING,
          expiresAt: presigned.expiresAt,
        },
        update: {
          type: MediaUploadType.SINGLE,
          status: MediaUploadStatus.UPLOADING,
          r2UploadId: null,
          partSize: null,
          totalParts: null,
          expiresAt: presigned.expiresAt,
          completedAt: null,
        },
      }),
      this.prisma.postMedia.update({
        where: { id: media.id },
        data: { status: PostMediaStatus.UPLOADING, etag: null },
      }),
      ...(media.postId
        ? [
            this.prisma.post.update({
              where: { id: media.postId },
              data: { status: PostStatus.PROCESSING },
            }),
          ]
        : []),
    ]);

    return {
      uploadId: upload.id,
      mediaId: media.id,
      type: MediaUploadType.SINGLE,
      uploadUrl: presigned.url,
      expiresAt: presigned.expiresAt,
      requiredHeaders: {
        "Content-Type": media.mimeType,
        "If-None-Match": "*",
      },
    };
  }

  private async initiateMultipartUpload(media: OwnedMedia) {
    const existing = media.upload;
    if (
      existing?.type === MediaUploadType.MULTIPART &&
      (existing.status === MediaUploadStatus.PENDING ||
        existing.status === MediaUploadStatus.UPLOADING) &&
      existing.r2UploadId &&
      existing.partSize &&
      existing.totalParts &&
      existing.expiresAt > new Date()
    ) {
      return {
        uploadId: existing.id,
        mediaId: media.id,
        type: MediaUploadType.MULTIPART,
        partSizeBytes: existing.partSize,
        totalParts: existing.totalParts,
        expiresAt: existing.expiresAt,
      };
    }

    await this.abortPreviousMultipartBestEffort(media);

    const { uploadId: r2UploadId } = await this.r2.createMultipartUpload(
      media.storageKey,
      media.mimeType,
    );
    const totalParts = Math.ceil(
      Number(media.sizeBytes) / MULTIPART_PART_SIZE_BYTES,
    );
    const expiresAt = new Date(Date.now() + MULTIPART_SESSION_LIFETIME_MS);

    try {
      const [upload] = await this.prisma.$transaction([
        this.prisma.mediaUpload.upsert({
          where: { mediaId: media.id },
          create: {
            mediaId: media.id,
            type: MediaUploadType.MULTIPART,
            status: MediaUploadStatus.UPLOADING,
            r2UploadId,
            partSize: MULTIPART_PART_SIZE_BYTES,
            totalParts,
            expiresAt,
          },
          update: {
            type: MediaUploadType.MULTIPART,
            status: MediaUploadStatus.UPLOADING,
            r2UploadId,
            partSize: MULTIPART_PART_SIZE_BYTES,
            totalParts,
            expiresAt,
            completedAt: null,
          },
        }),
        this.prisma.postMedia.update({
          where: { id: media.id },
          data: { status: PostMediaStatus.UPLOADING, etag: null },
        }),
        ...(media.postId
          ? [
              this.prisma.post.update({
                where: { id: media.postId },
                data: { status: PostStatus.PROCESSING },
              }),
            ]
          : []),
      ]);

      return {
        uploadId: upload.id,
        mediaId: media.id,
        type: MediaUploadType.MULTIPART,
        partSizeBytes: MULTIPART_PART_SIZE_BYTES,
        totalParts,
        expiresAt,
      };
    } catch (error) {
      await this.r2
        .abortMultipartUpload(media.storageKey, r2UploadId)
        .catch(() => undefined);
      throw error;
    }
  }

  private async completeMultipart(
    upload: OwnedUpload,
  ): Promise<ObjectMetadata | null> {
    this.assertActiveMultipartUpload(upload);

    const parts = await this.r2.listUploadedParts(
      upload.media.storageKey,
      upload.r2UploadId as string,
    );
    this.assertAllPartsUploaded(upload, parts);

    try {
      await this.r2.completeMultipartUpload(
        upload.media.storageKey,
        upload.r2UploadId as string,
        parts,
      );
    } catch (error) {
      const completedObject = await this.r2.headObject(upload.media.storageKey);
      if (!completedObject) {
        throw error;
      }
    }

    return this.r2.headObject(upload.media.storageKey);
  }

  private assertAllPartsUploaded(
    upload: OwnedUpload,
    parts: UploadedPart[],
  ): void {
    const totalParts = upload.totalParts;
    const partSize = upload.partSize;

    if (!totalParts || !partSize || parts.length !== totalParts) {
      throw new BadRequestException("Not all multipart chunks are uploaded");
    }

    for (let index = 0; index < totalParts; index += 1) {
      const part = parts[index];
      const partNumber = index + 1;

      if (!part || part.partNumber !== partNumber) {
        throw new BadRequestException(
          `Multipart chunk ${partNumber} is missing`,
        );
      }

      const expectedSize =
        partNumber === totalParts
          ? Number(upload.media.sizeBytes - BigInt(partSize * (totalParts - 1)))
          : partSize;

      if (part.size !== expectedSize) {
        throw new BadRequestException(
          `Multipart chunk ${partNumber} has an invalid size`,
        );
      }
    }
  }

  private assertObjectMatchesMedia(
    media: OwnedUpload["media"],
    object: ObjectMetadata,
  ): void {
    if (
      object.contentLength === undefined ||
      BigInt(object.contentLength) !== media.sizeBytes
    ) {
      throw new BadRequestException("Uploaded file size does not match");
    }

    if (object.contentType !== media.mimeType) {
      throw new BadRequestException("Uploaded file type does not match");
    }
  }

  private async rejectUploadedObject(upload: OwnedUpload): Promise<void> {
    await this.r2.deleteObject(upload.media.storageKey).catch(() => undefined);
    await this.prisma.$transaction([
      this.prisma.mediaUpload.update({
        where: { id: upload.id },
        data: { status: MediaUploadStatus.FAILED },
      }),
      this.prisma.postMedia.update({
        where: { id: upload.media.id },
        data: { status: PostMediaStatus.FAILED, etag: null },
      }),
    ]);
  }

  private assertMediaCanUpload(media: OwnedMedia): void {
    if (media.post?.deletedAt) {
      throw new NotFoundException("Post media was not found");
    }

    if (
      media.post &&
      media.post.status !== PostStatus.DRAFT &&
      media.post.status !== PostStatus.PROCESSING
    ) {
      throw new ConflictException("Media cannot be changed after publication");
    }

    this.assertMediaPayloadValid(media.type, media.mimeType, media.sizeBytes);
  }

  private assertMediaPayloadValid(
    type: PostMediaType,
    mimeType: string,
    sizeBytes: bigint,
  ): void {
    if (sizeBytes <= 0n) {
      throw new BadRequestException(
        "Media file size must be greater than zero",
      );
    }

    const isImage = type === PostMediaType.IMAGE;
    const allowedMimeTypes = isImage ? IMAGE_MIME_TYPES : VIDEO_MIME_TYPES;
    const maxBytes = isImage ? IMAGE_MAX_BYTES : VIDEO_MAX_BYTES;

    if (!allowedMimeTypes.has(mimeType)) {
      throw new BadRequestException("Media MIME type is not supported");
    }

    if (sizeBytes > BigInt(maxBytes)) {
      throw new BadRequestException(
        `${isImage ? "Image" : "Video"} exceeds the upload size limit`,
      );
    }
  }

  private assertActiveUpload(upload: OwnedUpload): void {
    this.assertUploadStatusIsActive(upload);
    this.assertUploadHasNotExpired(upload);
  }

  private assertUploadStatusIsActive(upload: OwnedUpload): void {
    if (
      upload.status !== MediaUploadStatus.PENDING &&
      upload.status !== MediaUploadStatus.UPLOADING
    ) {
      throw new ConflictException("Upload session is not active");
    }

    if (
      upload.media.post &&
      upload.media.post.status !== PostStatus.DRAFT &&
      upload.media.post.status !== PostStatus.PROCESSING
    ) {
      throw new ConflictException("Media cannot be changed after publication");
    }
  }

  private assertUploadHasNotExpired(upload: OwnedUpload): void {
    if (upload.expiresAt <= new Date()) {
      throw new GoneException("Upload session has expired");
    }
  }

  private assertActiveMultipartUpload(upload: OwnedUpload): void {
    this.assertActiveUpload(upload);

    if (
      upload.type !== MediaUploadType.MULTIPART ||
      !upload.r2UploadId ||
      !upload.partSize ||
      !upload.totalParts
    ) {
      throw new ConflictException("Upload is not a multipart session");
    }
  }

  private async getOwnedMedia(
    userId: string,
    mediaId: string,
  ): Promise<OwnedMedia> {
    const media = await this.prisma.postMedia.findFirst({
      where: {
        id: mediaId,
        ownerId: userId,
        OR: [{ postId: null }, { post: { deletedAt: null } }],
      },
      include: {
        upload: true,
        post: {
          select: { authorId: true, status: true, deletedAt: true },
        },
      },
    });

    if (!media) {
      throw new NotFoundException("Post media was not found");
    }

    return media;
  }

  private async getOwnedUpload(
    userId: string,
    uploadId: string,
  ): Promise<OwnedUpload> {
    const upload = await this.prisma.mediaUpload.findFirst({
      where: {
        id: uploadId,
        media: {
          ownerId: userId,
          OR: [{ postId: null }, { post: { deletedAt: null } }],
        },
      },
      include: {
        media: {
          include: {
            post: {
              select: { authorId: true, status: true, deletedAt: true },
            },
          },
        },
      },
    });

    if (!upload) {
      throw new NotFoundException("Media upload was not found");
    }

    return upload;
  }

  private async abortPreviousMultipartBestEffort(media: OwnedMedia) {
    const existing = media.upload;
    if (
      existing?.type !== MediaUploadType.MULTIPART ||
      !existing.r2UploadId ||
      existing.status === MediaUploadStatus.COMPLETED ||
      existing.status === MediaUploadStatus.ABORTED
    ) {
      return;
    }

    await this.r2
      .abortMultipartUpload(media.storageKey, existing.r2UploadId)
      .catch(() => undefined);
  }

  private completedResponse(upload: OwnedUpload) {
    return {
      uploadId: upload.id,
      mediaId: upload.media.id,
      status: MediaUploadStatus.COMPLETED,
      etag: upload.media.etag,
      url: this.r2.getPublicUrl(upload.media.storageKey),
    };
  }

  private isMissingMultipartUpload(error: unknown): boolean {
    if (typeof error !== "object" || error === null) {
      return false;
    }

    const candidate = error as {
      name?: string;
      $metadata?: { httpStatusCode?: number };
    };

    return (
      candidate.name === "NoSuchUpload" ||
      candidate.$metadata?.httpStatusCode === 404
    );
  }
}
