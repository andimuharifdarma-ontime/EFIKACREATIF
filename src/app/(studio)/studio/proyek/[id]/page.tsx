"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PlotPicModal } from "@/features/studio-workspace/components/PlotPicModal";
import { UploadVersionModal } from "@/features/studio-workspace/components/UploadVersionModal";
import { useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function StudioProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, update } = useDemoState();
  const project = state.projects.find((p) => p.id === id) ?? state.projects[0];

  const [plotOpen, setPlotOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const files = state.projectFiles.filter((f) => f.projectId === project.id);
  const revisions = state.revisions.filter((r) => r.projectId === project.id);

  function setProgress(pct: number) {
    update((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === project.id
          ? { ...p, progressPct: pct, status: pct === 100 ? "selesai" : "berjalan" }
          : p,
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <Link
        href="/studio"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-efika-secondary hover:text-efika-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Kembali ke Daftar Proyek Bersama (T-01)
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={`T-02 · ${project.code}`} tone="orange" />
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
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setPlotOpen(true)}>
            <Users className="h-4 w-4" strokeWidth={1.75} />
            Plotting PIC (CD)
          </Button>
          <Button variant="orange" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" strokeWidth={1.75} />
            Unggah Draft Versi Baru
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
              <span>Perbarui Progres Pengerjaan (Sinkron Real-Time ke Portal Klien)</span>
              <span className="tabular-nums text-efika-orange">{project.progressPct}%</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[20, 40, 60, 80, 100].map((val) => (
                <Button
                  key={val}
                  variant={project.progressPct === val ? "orange" : "outline"}
                  size="sm"
                  onClick={() => setProgress(val)}
                >
                  {val}%
                </Button>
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
            {files.map((f) => (
              <div key={f.id} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-efika-ink flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />
                  {f.versionLabel} — {f.title}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <PlotPicModal project={plotOpen ? project : null} onClose={() => setPlotOpen(false)} />
      <UploadVersionModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultProjectId={project.id}
      />
    </div>
  );
}
