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
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || "",
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || "465"),
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  smtpFrom: process.env.SMTP_FROM || process.env.SMTP_USER || "",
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

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(appEnv.googleClientId && appEnv.googleClientSecret);
}

export function isSmtpConfigured(): boolean {
  return Boolean(appEnv.smtpUser && appEnv.smtpPass);
}

export function getGoogleRedirectUri(): string {
  if (appEnv.googleRedirectUri) return appEnv.googleRedirectUri;
  return `${appEnv.appUrl.replace(/\/$/, "")}/api/integrations/google/callback`;
}
