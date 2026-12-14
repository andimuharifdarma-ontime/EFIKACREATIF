"use client";

import { useEffect, useState } from "react";
import { Lock, MessageCircle } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import type { UploadedFileResult } from "@/components/ui/FileUploadField";
import type { PaymentMethod, QuotationRecord } from "@/lib/domain/types";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";
import { DealStepSop } from "./DealStepSop";
import { DealStepPayment } from "./DealStepPayment";
import { DealStepReceipt } from "./DealStepReceipt";

interface DealCheckoutFlowProps {
  token: string;
}

export function DealCheckoutFlow({ token }: DealCheckoutFlowProps) {
  const [quotation, setQuotation] = useState<QuotationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sopChecked, setSopChecked] = useState(false);
  const [ndaEnabled, setNdaEnabled] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [proof, setProof] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/deals/${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!active) return;
        const qt = data.quotation as QuotationRecord;
        setQuotation(qt);
        setSopChecked(Boolean(qt.sopAcceptedAt));
        setNdaEnabled(qt.ndaEnabled);
        if (qt.status === "verified" || qt.status === "dp_submitted") setStep(3);
        else if (qt.status === "sop_accepted") setStep(2);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-6">
        <p className="text-sm text-efika-secondary">Memuat tautan penawaran...</p>
      </div>
    );
  }

  if (notFound || !quotation) {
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

  const waConfirmUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya ${quotation.clientName} (${quotation.brandName}) sudah meninjau Penawaran ${quotation.code}, menyetujui SOP, dan mengunggah konfirmasi DP 50% (${formatRupiah(quotation.dpAmount)}). Mohon bantu verifikasinya.`,
  );

  async function handleConfirmSop() {
    if (!sopChecked || !quotation) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/deals/${encodeURIComponent(quotation.dealToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept_sop",
          ndaEnabled,
          signerName: quotation.clientName,
        }),
      });
      if (!res.ok) {
        setError("Gagal menyimpan persetujuan SOP.");
        return;
      }
      setQuotation((prev) =>
        prev
          ? { ...prev, sopAcceptedAt: new Date().toISOString(), ndaEnabled, status: "sop_accepted" }
          : prev,
      );
      setStep(2);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitDp() {
    if (!quotation) return;
    if (method !== "tunai_onsite" && !proof) {
      setError("Mohon unggah bukti transfer atau resi QRIS terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/deals/${encodeURIComponent(quotation.dealToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_dp",
          method,
          proofUrl: proof?.url,
          proofFileName: proof?.fileName,
        }),
      });
      if (!res.ok) {
        setError("Gagal mengirim bukti pembayaran DP.");
        return;
      }
      setQuotation((prev) => (prev ? { ...prev, status: "dp_submitted", ndaEnabled } : prev));
      setStep(3);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyCredentials() {
    if (!quotation) return;
    navigator.clipboard?.writeText(`Email Login: ${quotation.clientEmail}`);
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
              { id: 3 as const, label: "3. Konfirmasi & Kuitansi" },
            ].map((s) => (
              <span
                key={s.id}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold border",
                  step === s.id
                    ? "border-efika-coral bg-efika-coral text-white"
                    : "border-efika-border bg-white text-efika-secondary",
                )}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        {step === 1 && (
          <DealStepSop
            quotation={quotation}
            sopChecked={sopChecked}
            ndaEnabled={ndaEnabled}
            onSopChange={setSopChecked}
            onNdaChange={setNdaEnabled}
            onConfirm={() => void handleConfirmSop()}
          />
        )}
        {step === 2 && (
          <DealStepPayment
            quotation={quotation}
            method={method}
            proof={proof}
            submitting={submitting}
            onMethodChange={setMethod}
            onProofChange={setProof}
            onBack={() => setStep(1)}
            onSubmit={() => void handleSubmitDp()}
          />
        )}
        {step === 3 && (
          <DealStepReceipt
            quotation={quotation}
            ndaEnabled={ndaEnabled}
            tempPassword="Dikirim via WA setelah DP diverifikasi Admin"
            waConfirmUrl={waConfirmUrl}
            copied={copied}
            onCopy={handleCopyCredentials}
          />
        )}
      </main>
    </div>
  );
}
