import { beforeEach, describe, expect, it } from "vitest";
import {
  checkPublicUploadRateLimit,
  checkStorageQuota,
  MAX_TOTAL_STORAGE_BYTES,
  MAX_UPLOAD_BYTES,
  resetUploadRateLimitForTest,
} from "@/lib/storage/upload-guard";

describe("Upload Size, Rate Limit & R2 Free-Tier Quota Guard", () => {
  beforeEach(() => {
    resetUploadRateLimitForTest();
  });

  it("caps single file uploads at 4 MB (safe under Vercel 4.5 MB limit) and total storage at 8.5 GB", () => {
    expect(MAX_UPLOAD_BYTES).toBe(4 * 1024 * 1024);
    expect(MAX_TOTAL_STORAGE_BYTES).toBe(Math.floor(8.5 * 1024 * 1024 * 1024));
  });

  it("allows storage below 8.5 GB and blocks once projected size exceeds 8.5 GB", () => {
    const ok = checkStorageQuota(1024 * 1024, 2 * 1024 * 1024);
    expect(ok.allowed).toBe(true);

    const blocked = checkStorageQuota(MAX_TOTAL_STORAGE_BYTES - 1024, 2048);
    expect(blocked.allowed).toBe(false);
    expect(blocked.projectedBytes).toBe(MAX_TOTAL_STORAGE_BYTES + 1024);
  });

  it("rate-limits public uploads to 10 requests per 15 minutes per IP", () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) {
      expect(checkPublicUploadRateLimit("203.0.113.10", now + i * 1000).allowed).toBe(true);
    }
    const eleventh = checkPublicUploadRateLimit("203.0.113.10", now + 11_000);
    expect(eleventh.allowed).toBe(false);
    expect(eleventh.retryAfterSeconds).toBeGreaterThan(0);

    // Different IP is unaffected
    expect(checkPublicUploadRateLimit("203.0.113.11", now + 11_000).allowed).toBe(true);
  });
});
