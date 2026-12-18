import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { stepCountFromProgress, syncProjectMilestones } from "@/lib/db/sync-milestones";

const patchProjectSchema = z.object({
  picDesignerId: z.string().optional(),
  progressPct: z.number().int().min(0).max(100).optional(),
  status: z.enum(["menunggu_dp", "berjalan", "menunggu_review", "revisi", "selesai"]).optional(),
  ndaEnabled: z.boolean().optional(),
  figmaMasterUrl: z.string().optional(),
  driveFinalUrl: z.string().optional(),
  completedStepOrder: z.number().int().min(1).max(5).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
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
    const parsed = patchProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data pembaruan proyek tidak valid." }, { status: 400 });
    }

    if (session.role === "client") {
      if (project.clientId !== session.userId) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      if (parsed.data.ndaEnabled !== undefined) {
        const updated = await prisma.project.update({
          where: { id },
          data: { ndaEnabled: parsed.data.ndaEnabled },
        });
        await prisma.auditLog.create({
          data: {
            actorId: session.userId,
            actorName: session.fullName,
            role: session.role,
            action: `${parsed.data.ndaEnabled ? "Mengaktifkan" : "Menonaktifkan"} NDA privasi pada ${project.code}`,
            entityCode: project.code,
          },
        });
        return NextResponse.json({ ok: true, project: updated });
      }
      return NextResponse.json({ error: "Aksi tidak diizinkan untuk klien." }, { status: 403 });
    }

    if (parsed.data.picDesignerId && session.role !== "creative_director") {
      return NextResponse.json(
        { error: "Plotting PIC hanya dapat dilakukan oleh Creative Director." },
        { status: 403 },
      );
    }

    const derivedProgressPct =
      parsed.data.progressPct !== undefined
        ? parsed.data.progressPct
        : parsed.data.completedStepOrder !== undefined
          ? parsed.data.completedStepOrder * 20
          : undefined;

    const derivedStatus =
      parsed.data.status ??
      (derivedProgressPct === 100
        ? "selesai"
        : derivedProgressPct !== undefined && project.status === "menunggu_dp"
          ? "berjalan"
          : undefined);

    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(parsed.data.picDesignerId ? { picDesignerId: parsed.data.picDesignerId } : {}),
        ...(derivedProgressPct !== undefined ? { progressPct: derivedProgressPct } : {}),
        ...(derivedStatus ? { status: derivedStatus } : {}),
        ...(parsed.data.figmaMasterUrl !== undefined ? { figmaMasterUrl: parsed.data.figmaMasterUrl } : {}),
        ...(parsed.data.driveFinalUrl !== undefined ? { driveFinalUrl: parsed.data.driveFinalUrl } : {}),
      },
    });

    if (parsed.data.completedStepOrder !== undefined) {
      await syncProjectMilestones(prisma, id, parsed.data.completedStepOrder, "exact");
    } else if (derivedProgressPct !== undefined) {
      await syncProjectMilestones(prisma, id, stepCountFromProgress(derivedProgressPct), "exact");
    } else if (parsed.data.picDesignerId) {
      await syncProjectMilestones(prisma, id, 1, "at_least");
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Memperbarui progres/detail proyek ${project.code} (${updated.progressPct}%)`,
        entityCode: project.code,
      },
    });

    return NextResponse.json({ ok: true, project: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui proyek." }, { status: 500 });
  }
}
