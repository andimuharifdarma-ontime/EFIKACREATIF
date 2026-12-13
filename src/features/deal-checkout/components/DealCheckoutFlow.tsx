"use client";

import { useState } from "react";
import { Lock, MessageCircle } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { useDemoState } from "@/lib/data/demo-store";
import type { PaymentMethod } from "@/lib/domain/types";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";
import { DealStepSop } from "./DealStepSop";
import { DealStepPayment } from "./DealStepPayment";
import { DealStepReceipt } from "./DealStepReceipt";

interface DealCheckoutFlowProps {
  token: string;
}

export function DealCheckoutFlow({ token }: DealCheckoutFlowProps) {
  const { state, update } = useDemoState();
  const quotation =
    state.quotations.find(
      (q) => q.dealToken.toLowerCase() === token.toLowerCase() || q.code === token,
    ) ?? state.quotations[0];

  const [step, setStep] = useState<1 | 2 | 3>(quotation.status === "verified" ? 3 : 1);
  const [sopChecked, setSopChecked] = useState(Boolean(quotation.sopAcceptedAt));
  const [ndaEnabled, setNdaEnabled] = useState(quotation.ndaEnabled);
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [proofName, setProofName] = useState("");
  const [copied, setCopied] = useState(false);

  const tempPassword = "EFK-8492-TMP";
  const waConfirmUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya ${quotation.clientName} (${quotation.brandName}) sudah meninjau Tautan Khusus Penawaran ${quotation.code}, menyetujui SOP, dan mengunggah bukti DP 50% (${formatRupiah(quotation.dpAmount)}). Mohon bantu verifikasinya ya, terima kasih!`,
  );

  function handleConfirmSop() {
    if (!sopChecked) return;
    update((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) =>
        q.id === quotation.id
          ? { ...q, sopAcceptedAt: new Date().toISOString(), ndaEnabled, status: "sop_accepted" }
          : q,
      ),
    }));
    setStep(2);
  }

  function handleSubmitDp() {
    const trxCode = `TRX-0${93 + state.payments.length}`;
    update((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) =>
        q.id === quotation.id ? { ...q, status: "dp_submitted", ndaEnabled } : q,
      ),
      payments: [
        {
          id: `pay-${Date.now()}`,
          code: trxCode,
          quotationCode: quotation.code,
          clientName: quotation.clientName,
          brandName: quotation.brandName,
          clientEmail: quotation.clientEmail,
          termType: "dp",
          method,
          source: "deal_link_01b",
          amount: quotation.dpAmount,
          status: "pending",
          proofFileName: proofName || "bukti_dp_50_terunggah.jpg",
          createdAt: new Date().toISOString(),
        },
        ...prev.payments,
      ],
    }));
    setStep(3);
  }

  function handleCopyCredentials() {
    navigator.clipboard?.writeText(
      `Email: ${quotation.clientEmail}\nPassword Sementara: ${tempPassword}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-efika-canvas">
      <header className="border-b border-efika-border bg-white">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <EfikaLogo variant="light" size="sm" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-efika-border bg-efika-canvas px-3 py-1 text-xs font-medium text-efika-secondary">
              <Lock className="h-3 w-3 text-efika-coral" strokeWidth={2} />
              pay.efikacreative.id/deal/{quotation.code}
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
              Tautan Khusus Penawaran, SOP &amp; DP 50% (Terpisah)
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
              {quotation.brandName} — {quotation.code}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {[
              { id: 1 as const, label: "D-01 SOP & NDA" },
              { id: 2 as const, label: "D-02 Bayar DP 50%" },
              { id: 3 as const, label: "D-03 Kuitansi & Akun" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  step === s.id
                    ? "border-efika-coral bg-efika-coral text-white"
                    : "border-efika-border bg-white text-efika-secondary hover:text-efika-ink",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {step === 1 && (
          <DealStepSop
            quotation={quotation}
            sopChecked={sopChecked}
            ndaEnabled={ndaEnabled}
            onSopChange={setSopChecked}
            onNdaChange={setNdaEnabled}
            onConfirm={handleConfirmSop}
          />
        )}
        {step === 2 && (
          <DealStepPayment
            quotation={quotation}
            method={method}
            proofName={proofName}
            onMethodChange={setMethod}
            onProofChange={setProofName}
            onBack={() => setStep(1)}
            onSubmit={handleSubmitDp}
          />
        )}
        {step === 3 && (
          <DealStepReceipt
            quotation={quotation}
            ndaEnabled={ndaEnabled}
            tempPassword={tempPassword}
            waConfirmUrl={waConfirmUrl}
            copied={copied}
            onCopy={handleCopyCredentials}
          />
        )}
      </main>
    </div>
  );
}
