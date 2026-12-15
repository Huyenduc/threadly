-- CreateEnum
CREATE TYPE "PostStatus" AS ENUM ('DRAFT', 'PROCESSING', 'PUBLISHED', 'FAILED');

-- CreateEnum
CREATE TYPE "PostVisibility" AS ENUM ('PUBLIC', 'FOLLOWERS', 'PRIVATE');

-- CreateEnum
CREATE TYPE "PostMediaType" AS ENUM ('IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "PostMediaStatus" AS ENUM ('PENDING', 'UPLOADING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "MediaUploadType" AS ENUM ('SINGLE', 'MULTIPART');

-- CreateEnum
CREATE TYPE "MediaUploadStatus" AS ENUM ('PENDING', 'UPLOADING', 'COMPLETED', 'ABORTED', 'FAILED');

-- CreateTable
CREATE TABLE "posts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "author_id" UUID NOT NULL,
    "content" TEXT,
    "status" "PostStatus" NOT NULL DEFAULT 'DRAFT',
    "visibility" "PostVisibility" NOT NULL DEFAULT 'PUBLIC',
    "client_request_id" TEXT NOT NULL,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "post_media" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "post_id" UUID NOT NULL,
    "type" "PostMediaType" NOT NULL,
    "status" "PostMediaStatus" NOT NULL DEFAULT 'PENDING',
    "storage_key" TEXT NOT NULL,
    "etag" TEXT,
    "original_filename" TEXT,
    "mime_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "duration_ms" INTEGER,
    "sort_order" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "post_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_uploads" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "media_id" UUID NOT NULL,
    "type" "MediaUploadType" NOT NULL,
    "status" "MediaUploadStatus" NOT NULL DEFAULT 'PENDING',
    "r2_upload_id" TEXT,
    "part_size" INTEGER,
    "total_parts" INTEGER,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "media_uploads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "posts_author_id_status_created_at_idx" ON "posts"("author_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "posts_status_published_at_idx" ON "posts"("status", "published_at");

-- CreateIndex
CREATE UNIQUE INDEX "posts_author_id_client_request_id_key" ON "posts"("author_id", "client_request_id");

-- CreateIndex
CREATE UNIQUE INDEX "post_media_storage_key_key" ON "post_media"("storage_key");

-- CreateIndex
CREATE INDEX "post_media_post_id_status_idx" ON "post_media"("post_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "post_media_post_id_sort_order_key" ON "post_media"("post_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "media_uploads_media_id_key" ON "media_uploads"("media_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_uploads_r2_upload_id_key" ON "media_uploads"("r2_upload_id");

-- CreateIndex
CREATE INDEX "media_uploads_status_expires_at_idx" ON "media_uploads"("status", "expires_at");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_media" ADD CONSTRAINT "post_media_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_uploads" ADD CONSTRAINT "media_uploads_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "post_media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
