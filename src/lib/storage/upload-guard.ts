export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (aman di bawah batas body 4.5 MB Vercel)
export const MAX_TOTAL_STORAGE_BYTES = Math.floor(8.5 * 1024 * 1024 * 1024); // 8.5 GB hard cap dari 10 GB gratis R2

const PUBLIC_UPLOAD_WINDOW_MS = 15 * 60 * 1000; // 15 menit
const PUBLIC_UPLOAD_MAX_PER_WINDOW = 10;

const uploadHitsByIp = new Map<string, number[]>();

export function getUploadClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

export function checkPublicUploadRateLimit(ip: string, now = Date.now()): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const key = ip || "unknown";
  const windowStart = now - PUBLIC_UPLOAD_WINDOW_MS;
  const recent = (uploadHitsByIp.get(key) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= PUBLIC_UPLOAD_MAX_PER_WINDOW) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + PUBLIC_UPLOAD_WINDOW_MS - now) / 1000));
    uploadHitsByIp.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  uploadHitsByIp.set(key, recent);

  // Prevent unbounded Map growth under high cardinality IPs
  if (uploadHitsByIp.size > 2000) {
    for (const [k, list] of uploadHitsByIp.entries()) {
      if (list.every((ts) => ts <= windowStart)) {
        uploadHitsByIp.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkStorageQuota(currentUsedBytes: number, incomingBytes: number): {
  allowed: boolean;
  projectedBytes: number;
  limitBytes: number;
} {
  const safeUsed = Math.max(0, Number.isFinite(currentUsedBytes) ? currentUsedBytes : 0);
  const safeIncoming = Math.max(0, Number.isFinite(incomingBytes) ? incomingBytes : 0);
  const projectedBytes = safeUsed + safeIncoming;
  return {
    allowed: projectedBytes <= MAX_TOTAL_STORAGE_BYTES,
    projectedBytes,
    limitBytes: MAX_TOTAL_STORAGE_BYTES,
  };
}

export function resetUploadRateLimitForTest(): void {
  uploadHitsByIp.clear();
}
