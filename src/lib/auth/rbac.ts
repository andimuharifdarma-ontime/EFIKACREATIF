import { cookies } from "next/headers";
import type { UserRole } from "@/lib/domain/types";
import { getPrisma } from "@/lib/db/prisma";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
} from "./session";

export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(raw);
    if (!session) return null;

    const prisma = getPrisma();
    if (prisma) {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { isActive: true, role: true },
      });
      if (!user || !user.isActive || user.role !== session.role) {
        return null;
      }
    }
    return session;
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
