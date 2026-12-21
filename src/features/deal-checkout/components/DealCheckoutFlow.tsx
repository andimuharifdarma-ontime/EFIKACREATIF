"use client";

import { Lock, MessageCircle } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";
import { useDealCheckout } from "../hooks/useDealCheckout";
import { DealStepSop } from "./DealStepSop";
import { DealStepPayment } from "./DealStepPayment";
import { DealStepReceipt } from "./DealStepReceipt";

export function DealCheckoutFlow({ token }: { token: string }) {
  const flow = useDealCheckout(token);
  const adminWa = useStudioWaPhone(flow.settings?.waPhone);

  if (flow.loading) {
    return (
      <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-6">
        <p className="text-sm text-efika-secondary">Memuat tautan penawaran...</p>
      </div>
    );
  }

  if (flow.notFound || !flow.quotation) {
    return (
      <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-efika-border bg-white p-8 text-center space-y-3">
          <EfikaLogo variant="light" size="sm" />
          <h1 className="text-xl font-bold text-efika-ink">Tautan Penawaran Tidak Ditemukan</h1>
          <p className="text-sm text-efika-secondary">
            Periksa kembali tautan yang dikirimkan Admin Efika Creative atau hubungi tim kami via
            WhatsApp untuk meminta tautan terbaru.
          </p>
        </div>
      </div>
    );
  }

  const { quotation } = flow;
  const waConfirmUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya ${quotation.clientName} (${quotation.brandName}) sudah meninjau Penawaran ${quotation.code}, menyetujui SOP, dan mengunggah konfirmasi DP 50% (${formatRupiah(quotation.dpAmount)}). Mohon bantu verifikasinya.`,
    adminWa,
  );

  return (
    <div className="min-h-screen bg-efika-canvas">
      <header className="border-b border-efika-border bg-white">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <EfikaLogo variant="light" size="sm" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-efika-border bg-efika-canvas px-3 py-1 text-xs font-medium text-efika-secondary">
              <Lock className="h-3 w-3 text-efika-coral" strokeWidth={2} />
              Penawaran Resmi · {quotation.code}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline text-xs text-efika-muted">
              Khusus untuk <strong className="text-efika-ink">{quotation.clientEmail}</strong>
            </span>
            <a
              href={waConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-efika-border bg-white px-3.5 text-xs font-semibold text-efika-ink hover:bg-efika-linen-soft"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={1.75} />
              Bantuan WA
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 lg:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-efika-coral">
              Konfirmasi Penawaran, SOP &amp; Pembayaran DP 50%
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
              {quotation.brandName} — {quotation.code}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {[
              { id: 1 as const, label: "1. SOP & NDA" },
              { id: 2 as const, label: "2. Bayar DP 50%" },
              { id: 3 as const, label: "3. Konfirmasi & Akun" },
            ].map((s) => (
              <span
                key={s.id}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold border",
                  flow.step === s.id
                    ? "border-efika-coral bg-efika-coral text-white"
                    : "border-efika-border bg-white text-efika-secondary",
                )}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {flow.error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {flow.error}
          </p>
        )}

        {flow.step === 1 && (
          <DealStepSop
            quotation={quotation}
            sopChecked={flow.sopChecked}
            ndaEnabled={flow.ndaEnabled}
            onSopChange={flow.setSopChecked}
            onNdaChange={flow.setNdaEnabled}
            onConfirm={() => void flow.confirmSop()}
          />
        )}
        {flow.step === 2 && (
          <DealStepPayment
            quotation={quotation}
            settings={flow.settings}
            method={flow.method}
            proof={flow.proof}
            submitting={flow.submitting}
            onMethodChange={flow.setMethod}
            onProofChange={flow.setProof}
            onBack={() => flow.setStep(1)}
            onSubmit={() => void flow.submitDp()}
          />
        )}
        {flow.step === 3 && (
          <DealStepReceipt
            quotation={quotation}
            receiptCode={flow.receiptCode}
            ndaEnabled={flow.ndaEnabled}
            tempPassword={flow.tempPassword}
            existingPersonalAccount={flow.existingPersonalAccount}
            waConfirmUrl={waConfirmUrl}
            copied={flow.copied}
            onCopy={flow.copyCredentials}
          />
        )}
      </main>
    </div>
  );
}
