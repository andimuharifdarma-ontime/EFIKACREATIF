import { describe, expect, it } from "vitest";
import {
  decryptOAuthToken,
  encryptOAuthToken,
} from "@/lib/meetings/google-calendar";
import { isValidMeetingUrl } from "@/lib/meetings/meet-url";

describe("Google Calendar OAuth Encryption & Meeting Link Validation", () => {
  it("encrypts and decrypts OAuth refresh tokens with AES-256-GCM", () => {
    const raw = "1//0gDummyRefreshTokenExample_Efika2026";
    const encrypted = encryptOAuthToken(raw);
    expect(encrypted).not.toContain(raw);
    expect(encrypted.split(".")).toHaveLength(3);
    expect(decryptOAuthToken(encrypted)).toBe(raw);
  });

  it("rejects tampered ciphertext", () => {
    const encrypted = encryptOAuthToken("1//0gDummySecret");
    const tampered = `${encrypted.slice(0, -4)}AAAA`;
    expect(() => decryptOAuthToken(tampered)).toThrow();
  });

  it("validates real video meeting URLs and blocks fake placeholder links", () => {
    expect(isValidMeetingUrl("https://meet.google.com/abc-defg-hij")).toBe(true);
    expect(isValidMeetingUrl("https://meet.jit.si/EfikaCreative-PRJ001-Room01")).toBe(true);
    expect(isValidMeetingUrl("https://us05web.zoom.us/j/1234567890")).toBe(true);

    expect(isValidMeetingUrl("https://meet.google.com/efk-menunggu-konfirmasi")).toBe(false);
    expect(isValidMeetingUrl("javascript:alert(1)")).toBe(false);
    expect(isValidMeetingUrl("")).toBe(false);
  });
});
