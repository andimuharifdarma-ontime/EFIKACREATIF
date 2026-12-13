"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Shield, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PlotPicModal } from "@/features/studio-workspace/components/PlotPicModal";
import { useDemoState } from "@/lib/data/demo-store";
import { sortStudioProjectsByUrgency } from "@/lib/domain/business-rules";
import type { ProjectRecord } from "@/lib/domain/types";
import { formatDeadlineCountdown } from "@/lib/utils";

export default function StudioProjectsPage() {
  const { state } = useDemoState();
  const [plotTarget, setPlotTarget] = useState<ProjectRecord | null>(null);

  const sortedProjects = sortStudioProjectsByUrgency(state.projects);
  const activeCount = state.projects.filter((p) => p.status !== "selesai").length;
  const needPicCount = state.projects.filter((p) => !p.picDesignerName).length;
  const openRevCount = state.revisions.filter((r) => r.status !== "selesai").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
            T-01 · Daftar Proyek Bersama (General → Detail · Urut Deadline Terdekat)
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
            Antrean Proyek Studio Efika Creative
          </h1>
        </div>
        <StatusBadge label={`Urutan: Urgensi Deadline (${sortedProjects.length})`} tone="orange" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Proyek Aktif Studio" value={activeCount} accent="default" />
        <KpiCard
          label="Deadline Mendesak (≤ H-3)"
          value={
            sortedProjects.filter(
              (p) => p.status !== "selesai" && formatDeadlineCountdown(p.deadlineAt).isUrgent,
            ).length
          }
          accent="coral"
        />
        <KpiCard label="Perlu Plotting CD" value={needPicCount} accent="orange" />
        <KpiCard label="Revisi Klien Langsung" value={openRevCount} accent="blue" />
      </div>

      <div className="space-y-3">
        {sortedProjects.map((prj) => {
          const countdown = formatDeadlineCountdown(prj.deadlineAt);
          return (
            <Card key={prj.id} className="p-5 grid gap-5 lg:grid-cols-12 lg:items-center">
              {/* Col 1: Project & Deliverable */}
              <div className="lg:col-span-5 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tabular-nums text-efika-orange">{prj.code}</span>
                  <span className="text-xs text-efika-muted">{prj.serviceCategory}</span>
                  {prj.ndaEnabled && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-efika-linen px-2 py-0.5 text-[11px] font-semibold text-efika-ink">
                      <Shield className="h-3 w-3 text-efika-coral" strokeWidth={2} />
                      NDA
                    </span>
                  )}
                </div>
                <h2 className="text-base font-bold text-efika-ink">{prj.title}</h2>
                <p className="text-xs text-efika-secondary">Klien: {prj.clientName} ({prj.brandName})</p>
              </div>

              {/* Col 2: PIC & Status */}
              <div className="lg:col-span-3 space-y-2">
                {prj.picDesignerName ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={prj.picDesignerName} tone="orange" size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-efika-ink">{prj.picDesignerName}</p>
                      <p className="text-[11px] text-efika-muted">
                        {prj.supportDesigners.length > 0 ? `+ ${prj.supportDesigners.join(", ")}` : "PIC Utama"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <StatusBadge label="Belum Di-plot CD" tone="danger" />
                )}
                <StatusBadge
                  label={
                    prj.status === "revisi"
                      ? "Tahap Revisi"
                      : prj.status === "selesai"
                        ? "Selesai 100%"
                        : "Produksi Berjalan"
                  }
                  tone={
                    prj.status === "revisi"
                      ? "warning"
                      : prj.status === "selesai"
                        ? "success"
                        : "orange"
                  }
                />
              </div>

              {/* Col 3: Progress & Countdown */}
              <div className="lg:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={countdown.isUrgent && prj.status !== "selesai" ? "text-status-danger" : "text-efika-secondary"}>
                    {prj.status === "selesai" ? "Tuntas" : countdown.label}
                  </span>
                  <span className="tabular-nums text-efika-ink">{prj.progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-efika-canvas border border-efika-border overflow-hidden">
                  <div
                    className={prj.progressPct === 100 ? "h-full bg-status-success" : "h-full bg-efika-orange"}
                    style={{ width: `${prj.progressPct}%` }}
                  />
                </div>
              </div>

              {/* Col 4: Quick Actions */}
              <div className="lg:col-span-2 flex flex-wrap lg:flex-col gap-2">
                <Link
                  href={`/studio/proyek/${prj.id}`}
                  className="inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-lg bg-efika-studio px-3 text-xs font-semibold text-white hover:bg-efika-raisin"
                >
                  Detail &amp; Tugas
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
                <Button
                  variant={prj.picDesignerName ? "outline" : "orange"}
                  size="sm"
                  className="w-full"
                  onClick={() => setPlotTarget(prj)}
                >
                  <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {prj.picDesignerName ? "Ubah PIC" : "Plotting PIC (CD)"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <PlotPicModal project={plotTarget} onClose={() => setPlotTarget(null)} />
    </div>
  );
}
