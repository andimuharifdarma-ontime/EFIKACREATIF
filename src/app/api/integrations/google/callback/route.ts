import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { appEnv, isGoogleOAuthConfigured } from "@/lib/env";
import {
  encryptOAuthToken,
  exchangeGoogleAuthCode,
} from "@/lib/meetings/google-calendar";

const STATE_COOKIE = "efika_google_oauth_state";

function safeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.redirect(new URL("/login", appEnv.appUrl));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const savedState = cookieStore.get(STATE_COOKIE)?.value || "";

  const redirectTo = (status: string, detail?: string) => {
    const dest = new URL("/admin/jadwal", appEnv.appUrl);
    dest.searchParams.set("google", status);
    if (detail) dest.searchParams.set("reason", detail.slice(0, 120));
    const res = NextResponse.redirect(dest);
    res.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  };

  if (oauthError) {
    return redirectTo("denied", oauthError);
  }
  if (!isGoogleOAuthConfigured()) {
    return redirectTo("not_configured");
  }
  if (!code || !state || !savedState || !safeMatch(state, savedState)) {
    return redirectTo("invalid_state");
  }

  const prisma = getPrisma();
  if (!prisma) {
    return redirectTo("error", "Database belum tersedia");
  }

  try {
    const { refreshToken, email } = await exchangeGoogleAuthCode(code);
    const encrypted = encryptOAuthToken(refreshToken);

    await prisma.studioSetting.upsert({
      where: { id: "default" },
      update: {
        googleCalendarEmail: email,
        googleRefreshTokenEnc: encrypted,
        googleConnectedAt: new Date(),
      },
      create: {
        id: "default",
        googleCalendarEmail: email,
        googleRefreshTokenEnc: encrypted,
        googleConnectedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menghubungkan Google Calendar (${email}) untuk Auto Google Meet`,
        entityCode: "STUDIO",
      },
    });

    return redirectTo("connected");
  } catch (err) {
    const msg = err instanceof Error ? err.message : "OAuth Google gagal";
    return redirectTo("error", msg);
  }
}
