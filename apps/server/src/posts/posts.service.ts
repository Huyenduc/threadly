import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  MediaUploadStatus,
  MediaUploadType,
  PostMediaStatus,
  PostStatus,
  PostVisibility,
  type Prisma,
  PrismaClient,
} from "@threadly/db";
import { MEDIA_MIME_EXTENSIONS } from "../media-uploads/media-upload.constants";
import { R2Service } from "../storage/r2.service";
import type { CreatePostDto } from "./dto/create-post.dto";
import type { PostFeedQueryDto } from "./dto/post-params.dto";

const postInclude = {
  author: {
    select: {
      id: true,
      username: true,
      profile: { select: { name: true, avatarUrl: true } },
    },
  },
  media: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.PostInclude;

type PostWithRelations = Prisma.PostGetPayload<{ include: typeof postInclude }>;

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function isR2NotFoundError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const candidate = error as {
    name?: string;
    $metadata?: { httpStatusCode?: number };
  };

  return (
    candidate.name === "NoSuchKey" ||
    candidate.name === "NotFound" ||
    candidate.$metadata?.httpStatusCode === 404
  );
}

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly r2: R2Service,
  ) {}

  async create(userId: string, input: CreatePostDto) {
    this.assertCreatePostInput(input);
    const existing = await this.findByIdempotencyKey(
      userId,
      input.clientRequestId,
    );

    if (existing) {
      return this.serializePost(existing);
    }

    const postId = randomUUID();
    const mediaMoves = await this.prepareMediaMoves(
      userId,
      postId,
      input.mediaIds,
    );
    const copiedKeys: string[] = [];

    try {
      await Promise.all(
        mediaMoves.map(async (move) => {
          await this.r2.copyObject(move.sourceKey, move.destinationKey);
          copiedKeys.push(move.destinationKey);
        }),
      );
    } catch (error) {
      await Promise.allSettled(
        copiedKeys.map((key) => this.r2.deleteObject(key)),
      );

      if (isR2NotFoundError(error)) {
        throw new GoneException(
          "Uploaded media has expired, please upload again",
        );
      }

      throw error;
    }

    try {
      const post = await this.prisma.$transaction(async (tx) => {
        await tx.post.create({
          data: {
            id: postId,
            authorId: userId,
            clientRequestId: input.clientRequestId,
            content: input.content ?? null,
            visibility: input.visibility,
            status: PostStatus.PUBLISHED,
            publishedAt: new Date(),
          },
        });

        await Promise.all(
          mediaMoves.map((move) =>
            tx.postMedia.update({
              where: { id: move.id },
              data: {
                postId,
                sortOrder: move.sortOrder,
                storageKey: move.destinationKey,
              },
            }),
          ),
        );

        return tx.post.findUniqueOrThrow({
          where: { id: postId },
          include: postInclude,
        });
      });

      void Promise.allSettled(
        mediaMoves.map((move) => this.r2.deleteObject(move.sourceKey)),
      );

      return this.serializePost(post);
    } catch (error) {
      await Promise.allSettled(
        copiedKeys.map((key) => this.r2.deleteObject(key)),
      );

      if (isUniqueConstraintError(error)) {
        const concurrentPost = await this.findByIdempotencyKey(
          userId,
          input.clientRequestId,
        );

        if (concurrentPost) {
          return this.serializePost(concurrentPost);
        }
      }

      throw error;
    }
  }

  async findAll({ cursor, limit }: PostFeedQueryDto) {
    const posts = await this.prisma.post.findMany({
      where: {
        status: PostStatus.PUBLISHED,
        visibility: PostVisibility.PUBLIC,
        deletedAt: null,
      },
      include: postInclude,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, limit) : posts;

    return {
      items: items.map((post) => this.serializePost(post)),
      nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    };
  }

  async findOne(userId: string, postId: string) {
    const post = await this.prisma.post.findFirst({
      where: { id: postId, deletedAt: null },
      include: postInclude,
    });

    if (!post || !this.canViewPost(post, userId)) {
      throw new NotFoundException("Post was not found");
    }

    return this.serializePost(post);
  }

  async publish(userId: string, postId: string) {
    const post = await this.findOwnedPost(userId, postId);

    if (post.status === PostStatus.PUBLISHED) {
      return this.serializePost(post);
    }

    if (post.status === PostStatus.FAILED) {
      throw new ConflictException("A failed post cannot be published");
    }

    if (!post.content && post.media.length === 0) {
      throw new BadRequestException("A post must contain text or media");
    }

    if (post.media.some((media) => media.status !== PostMediaStatus.READY)) {
      throw new ConflictException("All media must be ready before publishing");
    }

    const published = await this.prisma.post.update({
      where: { id: post.id },
      data: { status: PostStatus.PUBLISHED, publishedAt: new Date() },
      include: postInclude,
    });

    return this.serializePost(published);
  }

  async remove(userId: string, postId: string): Promise<void> {
    const post = await this.prisma.post.findFirst({
      where: { id: postId, authorId: userId, deletedAt: null },
      include: { media: { include: { upload: true } } },
    });

    if (!post) {
      throw new NotFoundException("Post was not found");
    }

    await this.prisma.$transaction([
      this.prisma.post.update({
        where: { id: post.id },
        data: { deletedAt: new Date() },
      }),
      this.prisma.mediaUpload.updateMany({
        where: {
          media: { postId: post.id },
          status: {
            in: [MediaUploadStatus.PENDING, MediaUploadStatus.UPLOADING],
          },
        },
        data: { status: MediaUploadStatus.ABORTED },
      }),
    ]);

    await Promise.allSettled(
      post.media.map(async (media) => {
        if (
          media.upload?.type === MediaUploadType.MULTIPART &&
          media.upload.r2UploadId &&
          media.upload.status !== MediaUploadStatus.COMPLETED
        ) {
          await this.r2
            .abortMultipartUpload(media.storageKey, media.upload.r2UploadId)
            .catch(() => undefined);
        }

        await this.r2.deleteObject(media.storageKey);
      }),
    );
  }

  private findByIdempotencyKey(userId: string, clientRequestId: string) {
    return this.prisma.post.findUnique({
      where: {
        authorId_clientRequestId: { authorId: userId, clientRequestId },
      },
      include: postInclude,
    });
  }

  private async findOwnedPost(userId: string, postId: string) {
    const post = await this.prisma.post.findFirst({
      where: { id: postId, authorId: userId, deletedAt: null },
      include: postInclude,
    });

    if (!post) {
      throw new NotFoundException("Post was not found");
    }

    return post;
  }

  private canViewPost(post: PostWithRelations, userId: string): boolean {
    if (post.authorId === userId) {
      return true;
    }

    return (
      post.status === PostStatus.PUBLISHED &&
      post.visibility === PostVisibility.PUBLIC
    );
  }

  private assertCreatePostInput(input: CreatePostDto): void {
    if (!input.content && input.mediaIds.length === 0) {
      throw new BadRequestException("A post must contain text or media");
    }
  }

  private async prepareMediaMoves(
    userId: string,
    postId: string,
    mediaIds: string[],
  ) {
    if (mediaIds.length === 0) {
      return [];
    }

    const mediaRecords = await this.prisma.postMedia.findMany({
      where: {
        id: { in: mediaIds },
        ownerId: userId,
        postId: null,
      },
    });

    if (mediaRecords.length !== mediaIds.length) {
      throw new BadRequestException(
        "One or more media items were not found or already used",
      );
    }

    const mediaById = new Map(mediaRecords.map((item) => [item.id, item]));

    return mediaIds.map((mediaId, sortOrder) => {
      const media = mediaById.get(mediaId);
      if (!media) {
        throw new BadRequestException("Media item was not found");
      }

      if (media.status !== PostMediaStatus.READY) {
        throw new ConflictException(
          "All media must be ready before publishing",
        );
      }

      const extension = MEDIA_MIME_EXTENSIONS[media.mimeType];
      if (!extension) {
        throw new BadRequestException("Media MIME type is not supported");
      }

      return {
        id: media.id,
        sortOrder,
        sourceKey: media.storageKey,
        destinationKey: `posts/${userId}/${postId}/${media.id}.${extension}`,
      };
    });
  }

  private serializePost(post: PostWithRelations) {
    return {
      id: post.id,
      content: post.content,
      status: post.status,
      visibility: post.visibility,
      publishedAt: post.publishedAt,
      createdAt: post.createdAt,
      author: post.author,
      media: post.media.map((media) => ({
        id: media.id,
        type: media.type,
        status: media.status,
        originalFilename: media.originalFilename,
        mimeType: media.mimeType,
        sizeBytes: Number(media.sizeBytes),
        width: media.width,
        height: media.height,
        durationMs: media.durationMs,
        sortOrder: media.sortOrder ?? 0,
        url:
          media.status === PostMediaStatus.READY
            ? this.r2.getPublicUrl(media.storageKey)
            : null,
      })),
    };
  }
}
