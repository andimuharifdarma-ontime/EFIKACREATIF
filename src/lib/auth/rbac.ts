import { cookies } from "next/headers";
import type { UserRole } from "@/lib/domain/types";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
} from "./session";

export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(raw);
  } catch {
    return null;
  }
}

export async function requireRole(
  allowedRoles: UserRole[],
): Promise<
  | { ok: true; session: SessionPayload }
  | { ok: false; status: 401 | 403; message: string }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      status: 401,
      message: "Sesi login tidak ditemukan. Silakan login terlebih dahulu.",
    };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      ok: false,
      status: 403,
      message: "Akses ditolak: peran akun Anda tidak memiliki izin untuk aksi ini.",
    };
  }
  return { ok: true, session };
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "designer":
    case "creative_director":
      return "/studio";
    default:
      return "/client";
  }
}
