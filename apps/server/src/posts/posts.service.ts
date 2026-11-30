import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  MediaUploadStatus,
  MediaUploadType,
  PostMediaStatus,
  PostMediaType,
  PostStatus,
  PostVisibility,
  type Prisma,
  PrismaClient,
} from "@threadly/db";
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  VIDEO_MAX_BYTES,
  VIDEO_MIME_TYPES,
} from "../media-uploads/media-upload.constants";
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

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
};

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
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

    try {
      const post = await this.prisma.post.create({
        data: {
          id: postId,
          authorId: userId,
          clientRequestId: input.clientRequestId,
          content: input.content ?? null,
          visibility: input.visibility,
          media: {
            create: input.media.map((media, sortOrder) => {
              const mediaId = randomUUID();
              const extension = MIME_EXTENSIONS[media.mimeType];

              if (!extension) {
                throw new BadRequestException(
                  "Media MIME type is not supported",
                );
              }

              return {
                id: mediaId,
                type: media.type,
                storageKey: `posts/${userId}/${postId}/${mediaId}.${extension}`,
                originalFilename: media.originalFilename,
                mimeType: media.mimeType,
                sizeBytes: BigInt(media.sizeBytes),
                width: media.width,
                height: media.height,
                durationMs: media.durationMs,
                sortOrder,
              };
            }),
          },
        },
        include: postInclude,
      });

      return this.serializePost(post);
    } catch (error) {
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
    if (!input.content && input.media.length === 0) {
      throw new BadRequestException("A post must contain text or media");
    }

    for (const media of input.media) {
      const isImage = media.type === PostMediaType.IMAGE;
      const allowedMimeTypes = isImage ? IMAGE_MIME_TYPES : VIDEO_MIME_TYPES;
      const maxBytes = isImage ? IMAGE_MAX_BYTES : VIDEO_MAX_BYTES;

      if (!allowedMimeTypes.has(media.mimeType)) {
        throw new BadRequestException(
          `MIME type does not match ${isImage ? "image" : "video"} media`,
        );
      }

      if (media.sizeBytes > maxBytes) {
        throw new BadRequestException(
          `${isImage ? "Image" : "Video"} exceeds the upload size limit`,
        );
      }
    }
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
        sortOrder: media.sortOrder,
        url:
          media.status === PostMediaStatus.READY
            ? this.r2.getPublicUrl(media.storageKey)
            : null,
      })),
    };
  }
}
