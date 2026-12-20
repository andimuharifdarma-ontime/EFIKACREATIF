"use client";

import { ArrowRight, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { QuotationRecord } from "@/lib/domain/types";
import { formatRupiah } from "@/lib/utils";

interface DealStepSopProps {
  quotation: QuotationRecord;
  sopChecked: boolean;
  ndaEnabled: boolean;
  onSopChange: (checked: boolean) => void;
  onNdaChange: (checked: boolean) => void;
  onConfirm: () => void;
}

export function DealStepSop({
  quotation,
  sopChecked,
  ndaEnabled,
  onSopChange,
  onNdaChange,
  onConfirm,
}: DealStepSopProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <StatusBadge label="Menunggu Persetujuan SOP" tone="warning" />
            <h2 className="mt-2 text-xl font-bold text-efika-ink">
              {quotation.serviceTitle}
            </h2>
          </div>
          <a
            href={`/api/pdf/quotation/${encodeURIComponent(quotation.code)}?token=${encodeURIComponent(quotation.dealToken)}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-efika-border bg-efika-canvas px-3.5 text-xs font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            <Download className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
            Quotation PDF
          </a>
        </div>

        <p className="text-sm text-efika-secondary leading-relaxed">
          {quotation.scopeBrief}
        </p>

        <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-efika-muted">
            Ringkasan Deliverable Disepakati
          </p>
          <ul className="space-y-1.5 text-sm text-efika-ink">
            {quotation.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-status-success shrink-0" strokeWidth={1.75} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 border-t border-efika-border pt-4">
          <label className="flex items-start gap-3 rounded-xl border border-efika-border bg-white p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={sopChecked}
              onChange={(e) => onSopChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-efika-coral"
            />
            <span className="text-sm text-efika-ink leading-relaxed">
              <strong>Saya menyetujui SOP Layanan Efika Creative</strong> (DP 50% sebelum
              produksi dimulai, 3× revisi terstruktur, &amp; serah terima file master pasca-lunas 100%).
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-efika-border bg-efika-linen/45 p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={ndaEnabled}
              onChange={(e) => onNdaChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-efika-coral"
            />
            <span className="text-sm text-efika-ink leading-relaxed">
              <strong>Aktifkan Opsi NDA (Kerahasiaan Karya)</strong>: Jika dicentang,
              karya ini tidak akan dipublikasikan ke Portofolio Publik Efika Creative.
            </span>
          </label>
        </div>
      </Card>

      <Card tone="warm" className="lg:col-span-5 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <h3 className="text-base font-bold text-efika-ink">Rincian Termin Pembayaran</h3>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-efika-secondary">Total Nilai Proyek</span>
              <span className="font-bold tabular-nums">{formatRupiah(quotation.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-efika-coral font-bold">
              <span>Termin 1 · DP 50% (Sekarang)</span>
              <span className="tabular-nums">{formatRupiah(quotation.dpAmount)}</span>
            </div>
            <div className="flex justify-between text-efika-muted">
              <span>Termin 2 · Pelunasan 50% (Saat 100%)</span>
              <span className="tabular-nums">
                {formatRupiah(quotation.totalAmount - quotation.dpAmount)}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-efika-border bg-white p-3.5 text-xs text-efika-secondary leading-relaxed">
            Akun Portal Klien akan dibuat otomatis oleh sistem tepat setelah bukti pembayaran
            DP 50% diverifikasi Admin.
          </div>
        </div>

        <Button
          variant="coral"
          size="lg"
          disabled={!sopChecked}
          onClick={onConfirm}
          className="w-full"
        >
          Setujui SOP &amp; Lanjut Bayar DP 50%
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </Card>
    </div>
  );
}
