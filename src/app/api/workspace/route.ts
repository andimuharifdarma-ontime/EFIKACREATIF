import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { loadRoleScopedWorkspace } from "@/lib/db/workspace-mapper";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const data = await loadRoleScopedWorkspace(prisma, session);
  return NextResponse.json(data);
}
