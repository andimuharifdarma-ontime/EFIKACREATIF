import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { appEnv, isS3StorageConfigured } from "@/lib/env";

let cachedClient: S3Client | null = null;

function getS3Client(): S3Client | null {
  if (!isS3StorageConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: appEnv.s3Region,
      endpoint: appEnv.s3Endpoint,
      credentials: {
        accessKeyId: appEnv.s3AccessKeyId,
        secretAccessKey: appEnv.s3SecretAccessKey,
      },
    });
  }
  return cachedClient;
}

/**
 * Generates a short-lived presigned download URL for private S3 / Cloudflare R2 objects
 * (such as Master .ZIP files or Payment Proofs).
 */
export async function createPrivateDownloadUrl(
  objectKey: string,
  expiresInSeconds = 300,
): Promise<string | null> {
  const client = getS3Client();
  if (!client) return null;

  const command = new GetObjectCommand({
    Bucket: appEnv.s3Bucket,
    Key: objectKey,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

/**
 * Generates a short-lived presigned upload URL for private S3 / Cloudflare R2 objects.
 */
export async function createPrivateUploadUrl(
  objectKey: string,
  contentType: string,
  expiresInSeconds = 300,
): Promise<string | null> {
  const client = getS3Client();
  if (!client) return null;

  const command = new PutObjectCommand({
    Bucket: appEnv.s3Bucket,
    Key: objectKey,
    ContentType: contentType,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}
