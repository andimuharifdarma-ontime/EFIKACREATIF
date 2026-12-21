"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { PaymentInstructionCard } from "@/components/ui/PaymentInstructionCard";
import type { StudioSettingDto } from "@/lib/db/catalog-mappers";
import type { PaymentMethod, QuotationRecord } from "@/lib/domain/types";
import { cn, formatRupiah } from "@/lib/utils";

interface DealStepPaymentProps {
  quotation: QuotationRecord;
  settings?: StudioSettingDto | null;
  method: PaymentMethod;
  proof: UploadedFileResult | null;
  submitting?: boolean;
  onMethodChange: (method: PaymentMethod) => void;
  onProofChange: (result: UploadedFileResult | null) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function DealStepPayment({
  quotation,
  settings,
  method,
  proof,
  submitting,
  onMethodChange,
  onProofChange,
  onBack,
  onSubmit,
}: DealStepPaymentProps) {
  const bankName = settings?.bankName || "BCA";
  const bankAccount = settings?.bankAccount || "774-092-8810";
  const bankHolder = settings?.bankHolder || "Efika Creative Studio";

  const paymentOptions: { id: PaymentMethod; title: string; detail: string }[] = [
    { id: "transfer", title: `Transfer Bank ${bankName}`, detail: `${bankAccount} a.n. ${bankHolder}` },
    { id: "qris", title: "QRIS Efika Studio", detail: "Scan QRIS resmi tanpa biaya tambahan" },
    { id: "tunai_onsite", title: "Tunai / Cash Onsite", detail: "Dicatat langsung oleh Admin saat bertemu" },
  ];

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
          Verifikasi manual oleh Admin Efika Creative
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {paymentOptions.map((opt) => (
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

      <PaymentInstructionCard
        method={method}
        amount={quotation.dpAmount}
        settings={settings}
      />

      {method !== "tunai_onsite" && (
        <FileUploadField
          label="Unggah Bukti Transfer / Resi QRIS"
          category="payment_proof"
          dealToken={quotation.dealToken}
          accept="image/png,image/jpeg,image/webp,application/pdf"
          helperText="Format PNG, JPG, WEBP, atau PDF (maks. 4 MB)"
          value={proof}
          onUploaded={onProofChange}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={onBack}>
          Kembali ke SOP
        </Button>
        <Button variant="coral" disabled={submitting} onClick={onSubmit}>
          {submitting ? "Mengirim..." : "Kirim Konfirmasi DP 50%"}
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>
    </Card>
  );
}
