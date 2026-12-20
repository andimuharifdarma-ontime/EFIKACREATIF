"use client";

import Link from "next/link";
import { use, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Eye,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateId, formatRupiah } from "@/lib/utils";
import { MasterFileLockedModal } from "@/features/client-portal/components/MasterFileLockedModal";

export default function ClientProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state } = useDemoState();
  const [lockOpen, setLockOpen] = useState(false);

  const project = state.projects.find((p) => p.id === id);
  if (!project) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="text-lg font-bold text-efika-ink">Proyek tidak ditemukan</p>
        <Link href="/client/proyek">
          <Button variant="outline">Kembali ke Proyek Saya</Button>
        </Link>
      </Card>
    );
  }

  const gate = canDownloadMasterFile(project);
  const files = state.projectFiles.filter((f) => f.projectId === project.id);

  return (
    <div className="space-y-6">
      <Link
        href="/client/proyek"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-efika-secondary hover:text-efika-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Kembali ke Proyek Saya
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-efika-coral">{project.code}</span>
            <StatusBadge {...getStatusBadgeProps(project.status)} />
            <StatusBadge {...getStatusBadgeProps(project.paymentStatus)} />
            {project.ndaEnabled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
                NDA Aktif
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-efika-ink">{project.title}</h1>
          <p className="text-sm text-efika-secondary">
            PIC Desainer: <strong className="text-efika-ink">{project.picDesignerName ?? "Menunggu Plotting"}</strong> · Deadline {formatDateId(project.deadlineAt)} · Nilai {formatRupiah(project.totalValue)}
          </p>
        </div>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-efika-ink">Pelacakan 5 Tahap Milestone</h2>
          <span className="text-sm font-bold text-efika-coral tabular-nums">
            {project.progressPct}% Selesai
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {project.milestones.map((step) => (
            <div
              key={step.stepOrder}
              className={`rounded-2xl border p-3.5 space-y-1.5 ${
                step.isCompleted
                  ? "border-emerald-200 bg-emerald-50/70"
                  : "border-efika-border bg-efika-canvas"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-efika-muted">
                  Tahap {step.stepOrder}
                </span>
                {step.isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" strokeWidth={1.75} />
                ) : (
                  <Circle className="h-4 w-4 text-efika-muted" strokeWidth={1.75} />
                )}
              </div>
              <p className="text-xs font-semibold text-efika-ink leading-snug">
                {step.title}
              </p>
              {step.completedAt && (
                <p className="text-[11px] text-efika-muted">{formatDateId(step.completedAt)}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold text-efika-ink">Ringkasan Brief Final</h2>
          <p className="text-sm text-efika-secondary leading-relaxed">{project.briefFinal}</p>
          <div className="pt-2 flex flex-wrap gap-2">
            <Link href="/client/revisi">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4" strokeWidth={1.75} />
                Buka Preview &amp; Revisi ({files.length} Versi)
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold text-efika-ink">Gerbang Serah Terima Master File</h2>
          {gate.allowed ? (
            <div className="space-y-3">
              <p className="text-sm text-emerald-800">
                Proyek sudah 100% selesai dan pembayaran lunas. Seluruh file final terbuka untuk diunduh.
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={`/api/projects/${project.id}/download-master?download=1`}>
                  <Button variant="coral" size="sm">
                    <Download className="h-4 w-4" strokeWidth={1.75} />
                    Unduh Master .ZIP
                  </Button>
                </a>
                {project.figmaMasterUrl && (
                  <a href={project.figmaMasterUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm">
                      Figma Master
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-efika-secondary">{gate.reason}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setLockOpen(true)}>
                  <Lock className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />
                  Coba Unduh Master .ZIP (Terkunci)
                </Button>
                <Link href="/client/pembayaran">
                  <Button variant="coral" size="sm">
                    Lihat Termin Pembayaran
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>

      <MasterFileLockedModal
        open={lockOpen}
        onClose={() => setLockOpen(false)}
        project={project}
      />
    </div>
  );
}
