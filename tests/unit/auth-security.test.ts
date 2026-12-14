import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";

describe("Custom Auth Security (scrypt + HMAC-SHA256 Session)", () => {
  it("hashes passwords with unique per-password salt and verifies accurately", async () => {
    const hash1 = await hashPassword("EfikaKopi2026!");
    const hash2 = await hashPassword("EfikaKopi2026!");
    expect(hash1).not.toBe(hash2);
    expect(await verifyPassword("EfikaKopi2026!", hash1)).toBe(true);
    expect(await verifyPassword("WrongPass2026!", hash1)).toBe(false);
  });

  it("signs and verifies valid session tokens and rejects tampered tokens", async () => {
    const token = await signSessionToken({
      userId: "usr-client-andi",
      email: "andi@kopisenja.id",
      fullName: "Andi Pratama",
      role: "client",
      mustChangePassword: false,
    });

    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe("usr-client-andi");
    expect(verified?.role).toBe("client");

    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("rejects expired session tokens", async () => {
    const expired = await signSessionToken(
      {
        userId: "usr-admin",
        email: "admin@efikacreative.id",
        fullName: "Bagus Vilio",
        role: "admin",
        mustChangePassword: false,
      },
      -10,
    );
    expect(await verifySessionToken(expired)).toBeNull();
  });
});
