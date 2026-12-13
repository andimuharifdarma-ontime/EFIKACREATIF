"use client";

import { ArrowRight, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PaymentMethod, QuotationRecord } from "@/lib/domain/types";
import { cn, formatRupiah } from "@/lib/utils";

interface DealStepPaymentProps {
  quotation: QuotationRecord;
  method: PaymentMethod;
  proofName: string;
  onMethodChange: (method: PaymentMethod) => void;
  onProofChange: (name: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; title: string; detail: string }[] = [
  { id: "transfer", title: "Transfer Bank BCA", detail: "8840-1293-44 a.n. Efika Creative" },
  { id: "qris", title: "QRIS Efika Studio", detail: "Scan QRIS resmi tanpa biaya tambahan" },
  { id: "tunai_onsite", title: "Tunai / Cash Onsite", detail: "Dicatat langsung oleh Admin saat bertemu" },
];

export function DealStepPayment({
  quotation,
  method,
  proofName,
  onMethodChange,
  onProofChange,
  onBack,
  onSubmit,
}: DealStepPaymentProps) {
  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-efika-border pb-4">
        <div>
          <StatusBadge label="SOP Disetujui · Tahap DP 50%" tone="coral" />
          <h2 className="mt-2 text-xl font-bold text-efika-ink">
            Pembayaran DP 50%:{" "}
            <span className="tabular-nums text-efika-coral">
              {formatRupiah(quotation.dpAmount)}
            </span>
          </h2>
        </div>
        <p className="text-xs text-efika-muted">
          Verifikasi manual oleh Admin via web &amp; WhatsApp
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {PAYMENT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onMethodChange(opt.id)}
            className={cn(
              "rounded-2xl border p-4 text-left transition-colors cursor-pointer",
              method === opt.id
                ? "border-efika-coral bg-efika-coral-soft"
                : "border-efika-border bg-white hover:bg-efika-canvas",
            )}
          >
            <p className="text-sm font-bold text-efika-ink">{opt.title}</p>
            <p className="mt-1 text-xs text-efika-secondary">{opt.detail}</p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-dashed border-efika-border-strong bg-efika-canvas p-5 space-y-3">
        <label className="flex flex-col items-center justify-center gap-2 text-center cursor-pointer">
          <Upload className="h-6 w-6 text-efika-coral" strokeWidth={1.75} />
          <span className="text-sm font-semibold text-efika-ink">
            {proofName
              ? `File terpilih: ${proofName}`
              : "Unggah Bukti Transfer / QRIS (JPG, PNG, PDF)"}
          </span>
          <span className="text-xs text-efika-muted">
            Opsional untuk metode Tunai Onsite (Admin akan mencatat langsung)
          </span>
          <input
            type="file"
            accept="image/*,.pdf"
            className="sr-only"
            onChange={(e) => onProofChange(e.target.files?.[0]?.name ?? "")}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={onBack}>
          Kembali ke SOP
        </Button>
        <Button variant="coral" onClick={onSubmit}>
          Kirim Bukti Pembayaran DP 50%
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>
    </Card>
  );
}
