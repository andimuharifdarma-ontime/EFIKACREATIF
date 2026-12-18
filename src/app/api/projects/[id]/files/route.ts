import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { syncProjectMilestones } from "@/lib/db/sync-milestones";

const createFileSchema = z.object({
  versionLabel: z.string().trim().min(2),
  title: z.string().trim().min(2),
  previewFigmaUrl: z.string().trim().default(""),
  previewDriveUrl: z.string().trim().default(""),
  fileUrl: z.string().optional(),
  fileName: z.string().optional(),
  storageKey: z.string().optional(),
  isMaster: z.boolean().default(false),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentSession();
  if (!session || session.role === "client") {
    return NextResponse.json(
      { error: "Hanya Tim Desain atau Admin yang dapat mengunggah versi berkas." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = createFileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Detail versi berkas tidak valid." }, { status: 400 });
    }

    const version = await prisma.projectFile.create({
      data: {
        projectId: project.id,
        versionLabel: parsed.data.versionLabel,
        title: parsed.data.title,
        previewFigmaUrl: parsed.data.previewFigmaUrl,
        previewDriveUrl: parsed.data.previewDriveUrl,
        fileUrl: parsed.data.fileUrl || null,
        fileName: parsed.data.fileName || null,
        storageKey: parsed.data.storageKey || null,
        isMaster: parsed.data.isMaster,
        uploadedById: session.userId,
      },
    });

    // Auto-advance milestone & progress: Draft -> Tahap 3 (60%), Master File -> Tahap 5 (100%)
    const targetStep = parsed.data.isMaster ? 5 : 3;
    const minProgress = targetStep * 20;
    const nextProgress = Math.max(project.progressPct, minProgress);

    await prisma.project.update({
      where: { id: project.id },
      data: {
        ...(parsed.data.isMaster && parsed.data.storageKey
          ? { masterZipKey: parsed.data.storageKey }
          : {}),
        ...(parsed.data.previewFigmaUrl ? { figmaMasterUrl: parsed.data.previewFigmaUrl } : {}),
        ...(parsed.data.previewDriveUrl ? { driveFinalUrl: parsed.data.previewDriveUrl } : {}),
        progressPct: nextProgress,
        status: parsed.data.isMaster ? "selesai" : "menunggu_review",
      },
    });

    await syncProjectMilestones(prisma, project.id, targetStep, "at_least");

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Mengunggah ${parsed.data.versionLabel} (${parsed.data.title}) pada ${project.code}`,
        entityCode: project.code,
      },
    });

    return NextResponse.json({ ok: true, version }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan versi berkas." }, { status: 500 });
  }
}
