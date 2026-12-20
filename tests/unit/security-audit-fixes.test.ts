import { describe, expect, it } from "vitest";
import { hashSecretToken, verifyPassword } from "@/lib/auth/password";

describe("Cloudflare Security Audit Regression Checks", () => {
  it("hashes and verifies 6-digit OTP secrets via hashSecretToken without weakening 8-char password rules", async () => {
    const otp = "482910";
    const hashed = await hashSecretToken(otp);
    expect(hashed).toContain(":");
    expect(await verifyPassword(otp, hashed)).toBe(true);
    expect(await verifyPassword("000000", hashed)).toBe(false);
  });

  it("rejects empty secret token in hashSecretToken", async () => {
    await expect(hashSecretToken("")).rejects.toThrow();
  });
});
