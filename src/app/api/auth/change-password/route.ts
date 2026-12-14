import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession, getDefaultRouteForRole } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";

const changePasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Password baru minimal 8 karakter."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi login tidak ditemukan." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Password tidak valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    if (prisma) {
      const passwordHash = await hashPassword(parsed.data.newPassword);
      await prisma.user.update({
        where: { id: session.userId },
        data: { passwordHash, mustChangePassword: false },
      });
    }

    const refreshed = await signSessionToken({
      userId: session.userId,
      email: session.email,
      fullName: session.fullName,
      role: session.role,
      mustChangePassword: false,
    });

    const response = NextResponse.json({
      ok: true,
      redirectTo: getDefaultRouteForRole(session.role),
    });
    response.cookies.set(SESSION_COOKIE_NAME, refreshed, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui password." },
      { status: 500 },
    );
  }
}
