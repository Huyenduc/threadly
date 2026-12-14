-- AlterTable: allow standalone PostMedia before attaching to a Post
ALTER TABLE "post_media" ADD COLUMN "owner_id" UUID;

UPDATE "post_media" AS pm
SET "owner_id" = p."author_id"
FROM "posts" AS p
WHERE pm."post_id" = p."id";

ALTER TABLE "post_media" ALTER COLUMN "owner_id" SET NOT NULL;
ALTER TABLE "post_media" ALTER COLUMN "post_id" DROP NOT NULL;
ALTER TABLE "post_media" ALTER COLUMN "sort_order" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "post_media_owner_id_post_id_status_idx" ON "post_media"("owner_id", "post_id", "status");

-- AddForeignKey
ALTER TABLE "post_media" ADD CONSTRAINT "post_media_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
