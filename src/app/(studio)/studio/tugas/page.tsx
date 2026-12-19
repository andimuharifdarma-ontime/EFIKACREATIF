"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";

export default function StudioMyTasksPage() {
  const { state } = useDemoState();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const myId = state.me?.id;
  const isDesigner = state.me?.role === "designer";

  const activeProjects = state.projects.filter((p) => {
    if (p.status === "selesai") return false;
    if (isDesigner && myId) {
      return p.picDesignerId === myId || p.supportDesignerIds.includes(myId);
    }
    return true;
  });

  async function handleStepClick(projectId: string, stepOrder: number) {
    const key = `${projectId}-${stepOrder}`;
    setSavingKey(key);
    try {
      const progressPct = stepOrder * 20;
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepOrder: stepOrder,
          progressPct,
          status: progressPct === 100 ? "selesai" : "berjalan",
        }),
      });
      if (res.ok) {
        await refreshWorkspaceState();
      }
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          Tugas Saya &amp; Milestone Aktif
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Checklist Pengerjaan Tim Desain
        </h1>
        <p className="mt-1 text-sm text-efika-secondary">
          Klik tahap milestone untuk memperbarui progres secara real-time ke Portal Klien.
        </p>
      </div>

      {activeProjects.length === 0 ? (
        <Card className="p-6 text-center text-sm text-efika-secondary">
          Semua proyek aktif telah selesai atau belum ada tugas yang berjalan.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {activeProjects.map((prj) => (
            <Card key={prj.id} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <Link
                    href={`/studio/proyek/${prj.id}`}
                    className="block truncate text-base font-bold text-efika-ink hover:text-efika-orange"
                  >
                    {prj.code} · {prj.brandName}
                  </Link>
                  {isDesigner && myId && (
                    <span className="text-[11px] font-semibold text-efika-orange">
                      Peran Anda:{" "}
                      {prj.picDesignerId === myId ? "PIC Utama" : "Anggota Tim Pendukung"}
                    </span>
                  )}
                </div>
                <StatusBadge label={`${prj.progressPct}%`} tone="orange" showDot={false} />
              </div>
              <ul className="space-y-2 text-sm">
                {prj.milestones.map((ms) => {
                  const key = `${prj.id}-${ms.stepOrder}`;
                  return (
                    <li key={ms.stepOrder}>
                      <button
                        type="button"
                        disabled={savingKey !== null}
                        onClick={() => void handleStepClick(prj.id, ms.stepOrder)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-efika-canvas transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {ms.isCompleted ? (
                            <CheckCircle2
                              className="h-4 w-4 text-status-success shrink-0"
                              strokeWidth={2}
                            />
                          ) : (
                            <Circle
                              className="h-4 w-4 text-efika-border-strong shrink-0"
                              strokeWidth={1.75}
                            />
                          )}
                          <span
                            className={
                              ms.isCompleted
                                ? "line-through text-efika-muted"
                                : "text-efika-ink font-medium"
                            }
                          >
                            {ms.title}
                          </span>
                        </span>
                        <span className="text-[11px] font-mono text-efika-muted tabular-nums">
                          {savingKey === key ? "..." : `${ms.stepOrder * 20}%`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
