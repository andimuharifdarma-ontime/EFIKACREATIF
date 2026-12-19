import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
} from "crypto";
import { appEnv, getGoogleRedirectUri } from "@/lib/env";

const OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

function deriveEncryptionKey(): Buffer {
  return createHash("sha256")
    .update(`efika-google-oauth:${appEnv.authSessionSecret}`)
    .digest();
}

/**
 * Encrypts sensitive OAuth refresh tokens at rest using AES-256-GCM.
 */
export function encryptOAuthToken(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${authTag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptOAuthToken(packed: string): string {
  const parts = packed.split(".");
  if (parts.length !== 3) {
    throw new Error("Format token terenkripsi tidak valid.");
  }
  const iv = Buffer.from(parts[0], "base64url");
  const authTag = Buffer.from(parts[1], "base64url");
  const ciphertext = Buffer.from(parts[2], "base64url");

  const decipher = createDecipheriv("aes-256-gcm", deriveEncryptionKey(), iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8");
}

export function buildGoogleOAuthAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: appEnv.googleClientId,
    redirect_uri: getGoogleRedirectUri(),
    response_type: "code",
    scope: OAUTH_SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleAuthCode(code: string): Promise<{
  accessToken: string;
  refreshToken: string;
  email: string;
}> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: appEnv.googleClientId,
      client_secret: appEnv.googleClientSecret,
      redirect_uri: getGoogleRedirectUri(),
      grant_type: "authorization_code",
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || "Gagal menukar kode OAuth Google.");
  }
  if (!tokenData.refresh_token) {
    throw new Error(
      "Google tidak mengirim refresh token. Pastikan klik Izinkan ulang agar akses permanen tersimpan.",
    );
  }

  const grantedScope = String(tokenData.scope || "");
  if (
    grantedScope &&
    !grantedScope.includes("calendar.events") &&
    !grantedScope.includes("/auth/calendar")
  ) {
    throw new Error(
      "Izin Google Calendar belum dicentang saat login Google. Klik Putuskan lalu Hubungkan ulang dan pastikan kotak akses Kalender dicentang.",
    );
  }

  let email = "Akun Google Studio";
  try {
    const infoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (infoRes.ok) {
      const info = await infoRes.json();
      if (info?.email) email = String(info.email);
    }
  } catch {
    // Non-fatal: email label falls back cleanly
  }

  return {
    accessToken: String(tokenData.access_token),
    refreshToken: String(tokenData.refresh_token),
    email,
  };
}

async function fetchFreshAccessToken(encryptedRefreshToken: string): Promise<string> {
  const refreshToken = decryptOAuthToken(encryptedRefreshToken);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: appEnv.googleClientId,
      client_secret: appEnv.googleClientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      data.error_description ||
        "Token Google Calendar kedaluwarsa. Silakan hubungkan ulang Google Calendar di halaman Jadwal Admin.",
    );
  }
  return String(data.access_token);
}

export async function createGoogleCalendarMeetEvent(input: {
  encryptedRefreshToken: string;
  summary: string;
  description: string;
  scheduledAt: Date;
  attendeeEmails: string[];
}): Promise<{ meetUrl: string; googleEventId: string }> {
  const accessToken = await fetchFreshAccessToken(input.encryptedRefreshToken);
  const startIso = input.scheduledAt.toISOString();
  const endIso = new Date(input.scheduledAt.getTime() + 60 * 60 * 1000).toISOString();

  const uniqueAttendees = Array.from(
    new Set(
      input.attendeeEmails
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes("@")),
    ),
  ).map((email) => ({ email }));

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: input.summary,
        description: input.description,
        start: { dateTime: startIso, timeZone: "Asia/Jakarta" },
        end: { dateTime: endIso, timeZone: "Asia/Jakarta" },
        attendees: uniqueAttendees,
        conferenceData: {
          createRequest: {
            requestId: randomUUID(),
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "email", minutes: 24 * 60 },
            { method: "popup", minutes: 30 },
          ],
        },
      }),
    },
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data?.error?.message || "Google Calendar API gagal membuat ruang Google Meet.",
    );
  }

  const videoEntry = Array.isArray(data?.conferenceData?.entryPoints)
    ? data.conferenceData.entryPoints.find(
        (ep: { entryPointType?: string; uri?: string }) =>
          ep.entryPointType === "video" && ep.uri,
      )
    : null;
  const meetUrl = String(data.hangoutLink || videoEntry?.uri || "").trim();

  if (!meetUrl.startsWith("https://meet.google.com/")) {
    throw new Error("Google Calendar membuat event, tetapi tautan Google Meet tidak dikembalikan.");
  }

  return {
    meetUrl,
    googleEventId: String(data.id || ""),
  };
}
