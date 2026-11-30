import { S3Client } from "@aws-sdk/client-s3";
import type { StorageConfig } from "./storage.config";

export const R2_CLIENT = Symbol("R2_CLIENT");

export function createR2Client(config: StorageConfig) {
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
}
