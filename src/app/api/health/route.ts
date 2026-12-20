import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db/prisma";
import { isS3StorageConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const prisma = getPrisma();
  const uptimeSec = Math.floor(process.uptime());

  if (!prisma) {
    return NextResponse.json(
      { status: "degraded", database: "not_configured", uptimeSec },
      { status: 503 },
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      storage: isS3StorageConfigured() ? "r2_s3" : "local_disk",
      uptimeSec,
    });
  } catch {
    return NextResponse.json(
      { status: "error", database: "unreachable", uptimeSec },
      { status: 503 },
    );
  }
}
