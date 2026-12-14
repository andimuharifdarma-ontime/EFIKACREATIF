import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { verifyPassword } from "@/lib/auth/password";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/session";
import { getDefaultRouteForRole } from "@/lib/auth/rbac";
import { SEED_PROFILES } from "@/lib/data/seed-accounts-sales";

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input login tidak valid." },
        { status: 400 },
      );
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const prisma = getPrisma();

    if (prisma) {
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: "Email atau password salah, atau akun belum aktif." },
          { status: 401 },
        );
      }

      const ok = await verifyPassword(parsed.data.password, user.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { error: "Email atau password salah." },
          { status: 401 },
        );
      }

      const token = await signSessionToken({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      });

      const redirectTo = user.mustChangePassword
        ? "/ganti-password"
        : getDefaultRouteForRole(user.role);

      const response = NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
        },
        redirectTo,
      });
      response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
      return response;
    }

    const demoUser = SEED_PROFILES.find(
      (p) => p.email.toLowerCase() === normalizedEmail,
    );
    if (!demoUser || !demoUser.isActive) {
      return NextResponse.json(
        { error: "Akun demo tidak ditemukan. Gunakan tombol masuk cepat di halaman login." },
        { status: 401 },
      );
    }

    const token = await signSessionToken({
      userId: demoUser.id,
      email: demoUser.email,
      fullName: demoUser.fullName,
      role: demoUser.role,
      mustChangePassword: demoUser.mustChangePassword,
    });

    const redirectTo = demoUser.mustChangePassword
      ? "/ganti-password"
      : getDefaultRouteForRole(demoUser.role);

    const response = NextResponse.json({
      user: {
        id: demoUser.id,
        email: demoUser.email,
        fullName: demoUser.fullName,
        role: demoUser.role,
        mustChangePassword: demoUser.mustChangePassword,
      },
      redirectTo,
      mode: "demo",
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses login." },
      { status: 500 },
    );
  }
}
