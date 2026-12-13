"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";

export default function StudioMyTasksPage() {
  const { state } = useDemoState();
  const activeProjects = state.projects.filter((p) => p.status !== "selesai");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          T-03 · Tugas Saya &amp; Milestone Aktif
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Checklist Pengerjaan Tim Desain
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {activeProjects.map((prj) => (
          <Card key={prj.id} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Link href={`/studio/proyek/${prj.id}`} className="text-base font-bold text-efika-ink hover:text-efika-orange">
                {prj.code} · {prj.brandName}
              </Link>
              <StatusBadge label={`${prj.progressPct}%`} tone="orange" showDot={false} />
            </div>
            <ul className="space-y-2 text-sm">
              {prj.milestones.map((ms) => (
                <li key={ms.stepOrder} className="flex items-center gap-2 text-efika-secondary">
                  {ms.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-status-success shrink-0" strokeWidth={2} />
                  ) : (
                    <Circle className="h-4 w-4 text-efika-border-strong shrink-0" strokeWidth={1.75} />
                  )}
                  <span className={ms.isCompleted ? "line-through text-efika-muted" : "text-efika-ink font-medium"}>
                    {ms.title}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
