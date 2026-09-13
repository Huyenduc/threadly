-- Existing bootstrap usernames were placeholders, so move those users into onboarding.
UPDATE "users"
SET "username" = NULL
WHERE "username" = 'user_' || "firebase_uid";

-- A null username means that the account still needs to finish onboarding.
ALTER TABLE "users" ALTER COLUMN "username" DROP NOT NULL;

-- PostgreSQL allows multiple NULL values in a unique index.
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
