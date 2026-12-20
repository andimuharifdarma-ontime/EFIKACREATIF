import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { appEnv, isS3StorageConfigured } from "@/lib/env";

let cachedClient: S3Client | null = null;

const LOCAL_UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
]);

export const PUBLIC_UPLOAD_CATEGORIES = new Set([
  "portfolio_cover",
  "article_cover",
  "service_cover",
  "qris",
]);

import { MAX_UPLOAD_BYTES } from "./upload-guard";
export { MAX_UPLOAD_BYTES };

function getS3Client(): S3Client | null {
  if (!isS3StorageConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: appEnv.s3Region,
      endpoint: appEnv.s3Endpoint.replace(/\/+$/, ""),
      credentials: {
        accessKeyId: appEnv.s3AccessKeyId,
        secretAccessKey: appEnv.s3SecretAccessKey,
      },
      // Required for Cloudflare R2 compatibility with @aws-sdk/client-s3 >= 3.729
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }
  return cachedClient;
}

export function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 120) || "upload.bin";
}

export function sanitizeCategory(category: string): string {
  const clean = category.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return clean || "general";
}

export async function storeUploadedBuffer(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  category: string;
}): Promise<{ storageKey: string }> {
  const safeCat = sanitizeCategory(params.category);
  const safeName = sanitizeFilename(params.originalName);
  const storageKey = `${safeCat}/${randomUUID()}-${safeName}`;

  const s3 = getS3Client();
  if (s3) {
    await s3.send(
      new PutObjectCommand({
        Bucket: appEnv.s3Bucket,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.mimeType,
      }),
    );
    return { storageKey };
  }

  const absTarget = path.resolve(LOCAL_UPLOAD_ROOT, storageKey);
  if (!absTarget.startsWith(LOCAL_UPLOAD_ROOT)) {
    throw new Error("Invalid storage path.");
  }
  await mkdir(path.dirname(absTarget), { recursive: true });
  await writeFile(absTarget, params.buffer);
  return { storageKey };
}

export async function readStoredFile(
  storageKey: string,
  options?: { downloadFilename?: string; inline?: boolean },
): Promise<{ buffer?: Buffer; redirectUrl?: string } | null> {
  const s3 = getS3Client();
  if (s3) {
    const safeDownloadName = options?.downloadFilename?.replace(/["\r\n]/g, "");
    const disposition = safeDownloadName
      ? `${options?.inline ? "inline" : "attachment"}; filename="${safeDownloadName}"`
      : undefined;
    const command = new GetObjectCommand({
      Bucket: appEnv.s3Bucket,
      Key: storageKey,
      ...(disposition ? { ResponseContentDisposition: disposition } : {}),
    });
    const redirectUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    return { redirectUrl };
  }

  const absTarget = path.resolve(LOCAL_UPLOAD_ROOT, storageKey);
  if (!absTarget.startsWith(LOCAL_UPLOAD_ROOT)) return null;
  try {
    const buffer = await readFile(absTarget);
    return { buffer };
  } catch {
    return null;
  }
}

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
