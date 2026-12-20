import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

/**
 * Hash password using Node's built-in scrypt KDF with per-password 16-byte random salt.
 * Stored format: `<saltHex>:<derivedKeyHex>`
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  if (plainPassword.length < 8) {
    throw new Error("Password minimal 8 karakter.");
  }
  return hashSecretToken(plainPassword);
}

/**
 * Hash short high-entropy secrets such as 6-digit OTPs using scrypt + random 16-byte salt.
 */
export async function hashSecretToken(plainSecret: string): Promise<string> {
  if (!plainSecret) {
    throw new Error("Token tidak boleh kosong.");
  }
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(plainSecret, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

/**
 * Constant-time verification against a stored `<saltHex>:<derivedKeyHex>` hash.
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const actual = (await scryptAsync(plainPassword, salt, expected.length)) as Buffer;
  if (expected.length !== actual.length) return false;

  return timingSafeEqual(expected, actual);
}
