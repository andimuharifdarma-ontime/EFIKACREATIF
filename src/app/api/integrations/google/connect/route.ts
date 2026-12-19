import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { appEnv, isGoogleOAuthConfigured } from "@/lib/env";
import { buildGoogleOAuthAuthorizeUrl } from "@/lib/meetings/google-calendar";

const STATE_COOKIE = "efika_google_oauth_state";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.redirect(new URL("/login", appEnv.appUrl));
  }

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(
      new URL("/admin/jadwal?google=not_configured", appEnv.appUrl),
    );
  }

  const state = randomBytes(24).toString("base64url");
  const authUrl = buildGoogleOAuthAuthorizeUrl(state);
  const res = NextResponse.redirect(authUrl);

  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  return res;
}
