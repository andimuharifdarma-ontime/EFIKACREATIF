"use client";

import Link from "next/link";
import { ArrowRight, Eye, Lock } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import type { ProjectRecord } from "@/lib/domain/types";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { formatRupiah } from "@/lib/utils";

interface MasterFileLockedModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectRecord | null;
}

export function MasterFileLockedModal({
  open,
  onClose,
  project,
}: MasterFileLockedModalProps) {
  if (!project) return null;
  const gate = canDownloadMasterFile(project);
  const remaining = Math.round(project.totalValue * 0.5);

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Akses Master File (.ZIP) Terkunci"
      subtitle="Proteksi hak cipta & SOP Efika Creative sebelum proyek selesai 100% dan lunas."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#FFD4CE] bg-efika-coral-soft/60 p-4 flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-efika-coral text-white">
            <Lock className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="text-sm space-y-1">
            <p className="font-semibold text-efika-ink">
              {project.code} — {project.brandName}
            </p>
            <p className="text-efika-secondary leading-relaxed">
              {gate.reason}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-efika-border bg-efika-canvas p-3">
            <p className="text-efika-muted">Progres Pengerjaan</p>
            <p className="mt-1 text-base font-bold text-efika-ink tabular-nums">
              {project.progressPct}% / 100%
            </p>
          </div>
          <div className="rounded-xl border border-efika-border bg-efika-canvas p-3">
            <p className="text-efika-muted">Sisa Pelunasan 50%</p>
            <p className="mt-1 text-base font-bold text-efika-ink tabular-nums">
              {formatRupiah(remaining)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-efika-border bg-white p-3.5 text-xs text-efika-secondary flex items-start gap-2.5">
          <Eye className="h-4 w-4 shrink-0 text-efika-coral mt-0.5" strokeWidth={1.75} />
          <p>
            Selama masa pengerjaan, Anda tetap bebas meninjau seluruh draft lewat{" "}
            <strong className="text-efika-ink">Mode Preview View-Only (Figma &amp; Google Drive)</strong>{" "}
            dan mengajukan revisi langsung ke Tim Desain.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Link href="/client/pembayaran" onClick={onClose}>
            <Button type="button" variant="coral">
              Ke Halaman Pelunasan
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </Link>
        </div>
      </div>
    </ModalBlur>
  );
}
