import type { PrismaClient } from "@prisma/client";

/**
 * Keeps the 5 ProjectMilestone rows strictly synchronized with project progress:
 * - 20% = Tahap 1 (Kickoff & Pemahaman Brief)
 * - 40% = Tahap 2 (Eksplorasi Konsep Visual)
 * - 60% = Tahap 3 (Presentasi Draft Awal)
 * - 80% = Tahap 4 (Tahap Revisi & Penyempurnaan)
 * - 100% = Tahap 5 (Finalisasi & Persiapan Master File)
 */
export async function syncProjectMilestones(
  prisma: PrismaClient,
  projectId: string,
  completedUpToStep: number,
  mode: "exact" | "at_least" = "exact",
) {
  const clamped = Math.max(0, Math.min(5, Math.floor(completedUpToStep)));
  const now = new Date();

  if (clamped > 0) {
    await prisma.projectMilestone.updateMany({
      where: {
        projectId,
        stepOrder: { lte: clamped },
        isCompleted: false,
      },
      data: {
        isCompleted: true,
        completedAt: now,
      },
    });
  }

  if (mode === "exact" && clamped < 5) {
    await prisma.projectMilestone.updateMany({
      where: {
        projectId,
        stepOrder: { gt: clamped },
        isCompleted: true,
      },
      data: {
        isCompleted: false,
        completedAt: null,
      },
    });
  }
}

export function stepCountFromProgress(progressPct: number): number {
  return Math.max(0, Math.min(5, Math.floor(progressPct / 20)));
}
