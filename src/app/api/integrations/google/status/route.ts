import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { getGoogleRedirectUri, isGoogleOAuthConfigured } from "@/lib/env";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }

  const configured = isGoogleOAuthConfigured();
  const redirectUri = getGoogleRedirectUri();
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({
      configured,
      connected: false,
      email: null,
      connectedAt: null,
      redirectUri,
    });
  }

  const setting = await prisma.studioSetting.findUnique({
    where: { id: "default" },
    select: {
      googleCalendarEmail: true,
      googleRefreshTokenEnc: true,
      googleConnectedAt: true,
    },
  });

  return NextResponse.json({
    configured,
    connected: Boolean(configured && setting?.googleRefreshTokenEnc),
    email: setting?.googleCalendarEmail ?? null,
    connectedAt: setting?.googleConnectedAt?.toISOString() ?? null,
    redirectUri,
  });
}

export async function DELETE() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  await prisma.studioSetting.upsert({
    where: { id: "default" },
    update: {
      googleCalendarEmail: null,
      googleRefreshTokenEnc: null,
      googleConnectedAt: null,
    },
    create: { id: "default" },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      actorName: session.fullName,
      role: session.role,
      action: "Memutuskan koneksi Google Calendar & Auto Google Meet",
      entityCode: "STUDIO",
    },
  });

  return NextResponse.json({ ok: true });
}
