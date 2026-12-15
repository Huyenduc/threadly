import { registerAs } from "@nestjs/config";
import { z } from "zod";

const storageConfigSchema = z.object({
  accountId: z.string().trim().min(1),
  accessKeyId: z.string().trim().min(1),
  secretAccessKey: z.string().trim().min(1),
  bucket: z.string().trim().min(1),
  publicBaseUrl: z.string().url(),
  presignedUrlExpiresInSeconds: z.coerce
    .number()
    .int()
    .min(60)
    .max(60 * 60)
    .default(15 * 60),
});

export type StorageConfig = z.infer<typeof storageConfigSchema>;

export const storageConfig = registerAs("storage", (): StorageConfig => {
  const result = storageConfigSchema.safeParse({
    accountId: process.env.R2_ACCOUNT_ID,
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucket: process.env.R2_BUCKET,
    publicBaseUrl: process.env.R2_PUBLIC_BASE_URL,
    presignedUrlExpiresInSeconds: process.env.R2_PRESIGNED_URL_EXPIRES_IN,
  });

  if (!result.success) {
    throw new Error(
      `Invalid R2 configuration: ${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
});
