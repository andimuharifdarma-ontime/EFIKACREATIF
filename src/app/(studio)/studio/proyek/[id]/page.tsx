"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PlotPicModal } from "@/features/studio-workspace/components/PlotPicModal";
import { UploadVersionModal } from "@/features/studio-workspace/components/UploadVersionModal";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function StudioProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useDemoState();
  const isCreativeDirector = state.me?.role === "creative_director";
  const project = state.projects.find((p) => p.id === id) ?? state.projects[0];

  const [plotOpen, setPlotOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [savingStep, setSavingStep] = useState<number | null>(null);

  if (!project) {
    return (
      <Card className="p-8 text-center text-sm text-efika-secondary">
        Proyek belum tersedia.
      </Card>
    );
  }

  const files = state.projectFiles.filter((f) => f.projectId === project.id);
  const revisions = state.revisions.filter((r) => r.projectId === project.id);

  async function updateMilestoneStage(stepOrder: number) {
    setSavingStep(stepOrder);
    try {
      const progressPct = stepOrder * 20;
      const res = await fetch(`/api/projects/${project.id}`, {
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
      setSavingStep(null);
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/studio"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-efika-secondary hover:text-efika-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Kembali ke Daftar Proyek Studio
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={project.code} tone="orange" />
            <span className="text-xs font-semibold text-efika-muted">
              Deadline: {formatDateWib(project.deadlineAt)}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
            {project.title}
          </h1>
          <p className="text-sm text-efika-secondary">
            Klien: {project.clientName} ({project.brandName}) · PIC Utama:{" "}
            <strong>{project.picDesignerName ?? "Belum di-plot"}</strong>
            {project.supportDesigners.length > 0 && (
              <>
                {" "}· Anggota Tim:{" "}
                <strong>{project.supportDesigners.join(", ")}</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isCreativeDirector && (
            <Button variant="outline" size="sm" onClick={() => setPlotOpen(true)}>
              <Users className="h-4 w-4" strokeWidth={1.75} />
              {project.picDesignerName ? "Atur PIC & Tim" : "Plotting PIC & Tim"}
            </Button>
          )}
          <Button variant="orange" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" strokeWidth={1.75} />
            Unggah Draft / Master
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-efika-ink">
            Brief Final Otomatis dari Admin (Pasca-DP 50%)
          </h2>
          <p className="text-sm text-efika-secondary leading-relaxed">{project.briefFinal}</p>

          <div className="border-t border-efika-border pt-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Klik Tahap Milestone untuk Sinkron Progres ke Portal Klien</span>
              <span className="tabular-nums text-efika-orange">{project.progressPct}%</span>
            </div>
            <div className="space-y-2">
              {project.milestones.map((ms) => (
                <button
                  key={ms.stepOrder}
                  type="button"
                  disabled={savingStep !== null}
                  onClick={() => void updateMilestoneStage(ms.stepOrder)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    ms.isCompleted
                      ? "border-emerald-200 bg-emerald-50/70 text-efika-ink"
                      : "border-efika-border bg-efika-canvas text-efika-secondary hover:border-efika-orange"
                  }`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    {ms.isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-efika-muted shrink-0" />
                    )}
                    <span>
                      Tahap {ms.stepOrder}: {ms.title}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-efika-muted tabular-nums">
                    {savingStep === ms.stepOrder ? "..." : `${ms.stepOrder * 20}%`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-efika-ink">
            Revisi Langsung dari Klien ({revisions.length})
          </h2>
          {revisions.length === 0 ? (
            <p className="text-xs text-efika-muted">Belum ada catatan revisi untuk proyek ini.</p>
          ) : (
            <div className="space-y-3">
              {revisions.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-efika-ink">{rev.versionLabel}</span>
                    <StatusBadge
                      label={rev.status === "selesai" ? "Selesai" : "Menunggu"}
                      tone={rev.status === "selesai" ? "success" : "warning"}
                    />
                  </div>
                  <p className="text-xs text-efika-secondary">{rev.notes}</p>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-efika-border pt-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-efika-muted">
              Versi Terunggah ({files.length})
            </h3>
            {files.length === 0 ? (
              <p className="text-xs text-efika-muted">Belum ada berkas versi terunggah.</p>
            ) : (
              files.map((f) => (
                <div key={f.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-efika-ink flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />
                    {f.versionLabel} — {f.title}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {isCreativeDirector && (
        <PlotPicModal project={plotOpen ? project : null} onClose={() => setPlotOpen(false)} />
      )}
      <UploadVersionModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultProjectId={project.id}
      />
    </div>
  );
}
