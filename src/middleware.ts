import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

const STRICT_AUTH_ENABLED =
  Boolean(process.env.DATABASE_URL?.startsWith("postgres")) &&
  process.env.NEXT_PUBLIC_DEMO_MODE === "false";

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedPortal =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/studio") ||
    pathname.startsWith("/client");

  if (STRICT_AUTH_ENABLED && isProtectedPortal) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }

    if (session.mustChangePassword) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/ganti-password", request.url)),
      );
    }

    if (pathname.startsWith("/admin") && session.role !== "admin") {
      return applySecurityHeaders(NextResponse.redirect(new URL("/login", request.url)));
    }
    if (
      pathname.startsWith("/studio") &&
      session.role !== "designer" &&
      session.role !== "creative_director"
    ) {
      return applySecurityHeaders(NextResponse.redirect(new URL("/login", request.url)));
    }
    if (pathname.startsWith("/client") && session.role !== "client") {
      return applySecurityHeaders(NextResponse.redirect(new URL("/login", request.url)));
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
