import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { loadRoleScopedWorkspace } from "@/lib/db/workspace-mapper";

function getRoleDashboardPath(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "designer" || role === "creative_director") return "/studio";
  if (role === "client") return "/client";
  return "/login";
}

export async function GET(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  // Defense-in-depth: direct browser address-bar visits redirect back to the user's dashboard
  if (request.headers.get("sec-fetch-mode") === "navigate") {
    return NextResponse.redirect(new URL(getRoleDashboardPath(session.role), request.url));
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const data = await loadRoleScopedWorkspace(prisma, session);
  return NextResponse.json(data, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
