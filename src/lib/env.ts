export const appEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://efikacreative.id",
  adminWaPhone: process.env.NEXT_PUBLIC_ADMIN_WA_PHONE || "6281382670872",
  adminWaDisplay: process.env.NEXT_PUBLIC_ADMIN_WA_DISPLAY || "+62 813-8267-0872",
  databaseUrl: process.env.DATABASE_URL || "",
  authSessionSecret:
    process.env.AUTH_SESSION_SECRET ||
    "efika-dev-only-session-secret-change-in-production-32bytes",
  s3Endpoint: process.env.S3_ENDPOINT || "",
  s3Region: process.env.S3_REGION || "auto",
  s3Bucket: process.env.S3_BUCKET || "efika-creative-private",
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || "",
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  isDemoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
} as const;

export function isDatabaseConfigured(): boolean {
  return Boolean(appEnv.databaseUrl && appEnv.databaseUrl.startsWith("postgres"));
}

export function isS3StorageConfigured(): boolean {
  return Boolean(
    appEnv.s3Endpoint &&
      appEnv.s3Bucket &&
      appEnv.s3AccessKeyId &&
      appEnv.s3SecretAccessKey,
  );
}

export function isGeminiConfigured(): boolean {
  return Boolean(appEnv.geminiApiKey);
}
