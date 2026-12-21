import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { stepCountFromProgress, syncProjectMilestones } from "@/lib/db/sync-milestones";

const patchProjectSchema = z.object({
  picDesignerId: z.string().min(1).optional(),
  supportDesignerIds: z.array(z.string().min(1)).max(12).optional(),
  progressPct: z.number().int().min(0).max(100).optional(),
  status: z.enum(["menunggu_dp", "berjalan", "menunggu_review", "revisi", "selesai"]).optional(),
  ndaEnabled: z.boolean().optional(),
  figmaMasterUrl: z.string().optional(),
  driveFinalUrl: z.string().optional(),
  completedStepOrder: z.number().int().min(1).max(5).optional(),
  deadlineAt: z.string().trim().min(8).optional(),
  deadlineReason: z.string().trim().max(240).optional(),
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

    const isPlottingTeam =
      parsed.data.picDesignerId !== undefined || parsed.data.supportDesignerIds !== undefined;

    if (isPlottingTeam && session.role !== "creative_director") {
      return NextResponse.json(
        { error: "Plotting PIC & anggota tim hanya dapat dilakukan oleh Creative Director." },
        { status: 403 },
      );
    }

    let nextDeadlineDate: Date | undefined = undefined;
    let deadlineAuditNote: string | null = null;
    if (parsed.data.deadlineAt !== undefined) {
      if (session.role !== "admin" && session.role !== "creative_director") {
        return NextResponse.json(
          { error: "Penyesuaian tanggal deadline hanya dapat dilakukan oleh Admin atau Creative Director." },
          { status: 403 },
        );
      }
      const d = new Date(
        parsed.data.deadlineAt.length === 10
          ? `${parsed.data.deadlineAt}T18:00:00+07:00`
          : parsed.data.deadlineAt,
      );
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: "Format tanggal deadline tidak valid." }, { status: 400 });
      }
      nextDeadlineDate = d;
      const formattedDate = d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      deadlineAuditNote = parsed.data.deadlineReason
        ? `Menyesuaikan deadline ${project.code} menjadi ${formattedDate} (Alasan: ${parsed.data.deadlineReason})`
        : `Menyesuaikan deadline ${project.code} menjadi ${formattedDate}`;
    }

    // Validate all plotted IDs are active internal studio members (designer / creative_director)
    let normalizedPicId = parsed.data.picDesignerId;
    let normalizedSupportIds: string[] | undefined = undefined;
    let teamAuditNote: string | null = null;

    if (isPlottingTeam) {
      const targetPicId = normalizedPicId ?? project.picDesignerId ?? undefined;
      const requestedSupport = parsed.data.supportDesignerIds ?? project.supportDesignerIds ?? [];
      const candidateIds = Array.from(
        new Set([...(targetPicId ? [targetPicId] : []), ...requestedSupport]),
      );

      const validUsers =
        candidateIds.length > 0
          ? await prisma.user.findMany({
              where: {
                id: { in: candidateIds },
                isActive: true,
                role: { in: ["designer", "creative_director"] },
              },
              select: { id: true, fullName: true },
            })
          : [];

      const validMap = new Map(validUsers.map((u) => [u.id, u.fullName]));

      if (normalizedPicId && !validMap.has(normalizedPicId)) {
        return NextResponse.json(
          { error: "PIC utama harus berupa akun Tim Desain / Creative Director yang aktif." },
          { status: 400 },
        );
      }

      if (parsed.data.supportDesignerIds !== undefined) {
        const invalidSupport = parsed.data.supportDesignerIds.find((sid) => !validMap.has(sid));
        if (invalidSupport) {
          return NextResponse.json(
            { error: "Semua anggota tim tambahan harus akun Desainer / CD yang aktif." },
            { status: 400 },
          );
        }
      }

      // Deduplicate and exclude PIC utama from support designer list
      normalizedSupportIds = Array.from(
        new Set(requestedSupport.filter((sid) => validMap.has(sid) && sid !== targetPicId)),
      );

      const picName = targetPicId ? validMap.get(targetPicId) ?? "-" : "Belum ditentukan";
      const supportNames = normalizedSupportIds
        .map((sid) => validMap.get(sid))
        .filter((n): n is string => Boolean(n));

      teamAuditNote =
        supportNames.length > 0
          ? `Memperbarui tim ${project.code}: PIC ${picName} · Anggota: ${supportNames.join(", ")}`
          : `Memperbarui tim ${project.code}: PIC ${picName}`;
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
        ...(normalizedPicId ? { picDesignerId: normalizedPicId } : {}),
        ...(normalizedSupportIds !== undefined
          ? { supportDesignerIds: normalizedSupportIds }
          : {}),
        ...(derivedProgressPct !== undefined ? { progressPct: derivedProgressPct } : {}),
        ...(derivedStatus ? { status: derivedStatus } : {}),
        ...(parsed.data.figmaMasterUrl !== undefined ? { figmaMasterUrl: parsed.data.figmaMasterUrl } : {}),
        ...(parsed.data.driveFinalUrl !== undefined ? { driveFinalUrl: parsed.data.driveFinalUrl } : {}),
        ...(nextDeadlineDate ? { deadlineAt: nextDeadlineDate } : {}),
      },
    });

    if (parsed.data.completedStepOrder !== undefined) {
      await syncProjectMilestones(prisma, id, parsed.data.completedStepOrder, "exact");
    } else if (derivedProgressPct !== undefined) {
      await syncProjectMilestones(prisma, id, stepCountFromProgress(derivedProgressPct), "exact");
    } else if (normalizedPicId) {
      await syncProjectMilestones(prisma, id, 1, "at_least");
    }

    const combinedAudit = [teamAuditNote, deadlineAuditNote].filter(Boolean).join(" · ");

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action:
          combinedAudit ||
          `Memperbarui progres/detail proyek ${project.code} (${updated.progressPct}%)`,
        entityCode: project.code,
      },
    });

    return NextResponse.json({ ok: true, project: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui proyek." }, { status: 500 });
  }
}
