"use client";

import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Lock,
  UploadCloud,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PaymentRecord, ProjectRecord } from "@/lib/domain/types";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatRupiah } from "@/lib/utils";

interface ProjectPaymentCardProps {
  project: ProjectRecord;
  payments: PaymentRecord[];
  onInspectLock: (project: ProjectRecord) => void;
  onUploadPelunasan: (project: ProjectRecord) => void;
}

export function ProjectPaymentCard({
  project,
  payments,
  onInspectLock,
  onUploadPelunasan,
}: ProjectPaymentCardProps) {
  const halfAmount = Math.round(project.totalValue * 0.5);
  const gate = canDownloadMasterFile(project);
  const dpReceipt =
    payments.find((p) => p.termType === "dp")?.receiptNumber ??
    `KWT-${project.quotationCode}`;
  const pelunasanPayment = payments.find((p) => p.termType === "pelunasan");
  const finalInvoice =
    pelunasanPayment?.receiptNumber ?? pelunasanPayment?.code ?? `INV-${project.code}`;

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-efika-coral">{project.code}</span>
            <StatusBadge {...getStatusBadgeProps(project.paymentStatus)} />
            <StatusBadge {...getStatusBadgeProps(project.status)} />
          </div>
          <h2 className="text-lg font-bold text-efika-ink">{project.title}</h2>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-efika-muted">Total Kontrak</p>
          <p className="text-lg font-bold text-efika-ink tabular-nums">
            {formatRupiah(project.totalValue)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">Termin 1 · DP 50%</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Terverifikasi
            </span>
          </div>
          <p className="text-base font-bold text-efika-ink tabular-nums">
            {formatRupiah(halfAmount)}
          </p>
          <a
            href={`/api/pdf/receipt/${encodeURIComponent(dpReceipt)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
            Unduh Kuitansi DP (PDF)
          </a>
        </div>

        <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-efika-secondary">
              Termin 2 · Pelunasan 50%
            </span>
            <StatusBadge {...getStatusBadgeProps(project.paymentStatus)} />
          </div>
          <p className="text-base font-bold text-efika-ink tabular-nums">
            {formatRupiah(halfAmount)}
          </p>
          {project.paymentStatus === "paid_full" ? (
            <a
              href={`/api/pdf/invoice/${encodeURIComponent(finalInvoice)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-efika-coral hover:underline"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
              Unduh Invoice Lunas 100% (PDF)
            </a>
          ) : project.paymentStatus === "full_submitted" ? (
            <p className="text-xs font-medium text-amber-700">
              Bukti pelunasan sudah dikirim — menunggu verifikasi Admin.
            </p>
          ) : (
            <Button variant="coral" size="sm" onClick={() => onUploadPelunasan(project)}>
              <UploadCloud className="h-3.5 w-3.5" strokeWidth={1.75} />
              Upload Bukti Pelunasan 50%
            </Button>
          )}
        </div>
      </div>

      <div
        className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
          gate.allowed
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-[#FFD4CE] bg-efika-coral-soft/50"
        }`}
      >
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-efika-ink">
            {gate.allowed
              ? "Serah Terima Master File Terbuka"
              : "Master File (.ZIP) Masih Terkunci"}
          </p>
          <p className="text-xs text-efika-secondary">
            {gate.allowed
              ? "Seluruh aset master siap diunduh permanen tanpa batas."
              : gate.reason}
          </p>
        </div>

        {gate.allowed ? (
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
            {project.driveFinalUrl && (
              <a href={project.driveFinalUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm">
                  Google Drive Final
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </a>
            )}
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => onInspectLock(project)}>
            <Lock className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
            Info Kunci Master File
          </Button>
        )}
      </div>
    </Card>
  );
}
