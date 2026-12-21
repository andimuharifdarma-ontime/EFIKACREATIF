"use client";

import { useState } from "react";
import { Building2, Check, Copy, ExternalLink, MapPin, MessageCircle, QrCode } from "lucide-react";
import type { PaymentMethod } from "@/lib/domain/types";
import type { StudioSettingDto } from "@/lib/db/catalog-mappers";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";

interface PaymentInstructionCardProps {
  method: PaymentMethod;
  amount: number;
  settings?: StudioSettingDto | null;
}

export function PaymentInstructionCard({
  method,
  amount,
  settings,
}: PaymentInstructionCardProps) {
  const [copied, setCopied] = useState(false);
  const adminWa = useStudioWaPhone(settings?.waPhone);

  const bankName = settings?.bankName || "BCA";
  const bankAccount = settings?.bankAccount || "774-092-8810";
  const bankHolder = settings?.bankHolder || "Efika Creative Studio";
  const qrisUrl = settings?.qrisUrl?.trim() || "";

  function handleCopyAccount() {
    const cleanNumber = bankAccount.replace(/\s+/g, "");
    navigator.clipboard?.writeText(cleanNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (method === "transfer") {
    return (
      <div className="rounded-xl border border-efika-coral/25 bg-efika-coral-soft/45 p-4 space-y-2.5 text-xs">
        <div className="flex items-center gap-2 font-bold text-efika-ink">
          <Building2 className="h-4 w-4 text-efika-coral shrink-0" strokeWidth={1.85} />
          <span>Tujuan Transfer Rekening Resmi</span>
        </div>

        <div className="rounded-lg border border-efika-border bg-white px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-efika-muted">
              Bank {bankName}
            </p>
            <p className="text-base font-extrabold tracking-wide text-efika-ink tabular-nums">
              {bankAccount}
            </p>
            <p className="text-xs text-efika-secondary">
              a.n. <strong className="text-efika-ink">{bankHolder}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAccount}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-efika-border bg-efika-canvas px-3 py-2 text-xs font-semibold text-efika-ink hover:border-efika-coral transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-efika-coral" />
                <span>Salin</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[11.5px] text-efika-secondary">
          Transfer sesuai nominal{" "}
          <strong className="text-efika-ink tabular-nums">{formatRupiah(amount)}</strong>, lalu
          unggah bukti transfer di bawah.
        </p>
      </div>
    );
  }

  if (method === "qris") {
    const waQrisUrl = buildWhatsAppUrl(
      `Halo Admin Efika Creative, saya ingin membayar sebesar ${formatRupiah(amount)} via QRIS. Mohon kirimkan gambar QRIS terbaru.`,
      adminWa,
    );

    return (
      <div className="rounded-xl border border-efika-coral/25 bg-efika-coral-soft/45 p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-efika-ink">
            <QrCode className="h-4 w-4 text-efika-coral shrink-0" strokeWidth={1.85} />
            <span>Scan QRIS Resmi — {bankHolder}</span>
          </div>
          {qrisUrl && (
            <a
              href={qrisUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-efika-coral hover:underline"
            >
              Perbesar <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {qrisUrl ? (
          <div className="rounded-xl border border-efika-border bg-white p-3 flex flex-col items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrisUrl}
              alt={`QRIS ${bankHolder}`}
              className="max-h-60 w-auto rounded-lg object-contain"
            />
            <p className="text-[11.5px] text-efika-secondary text-center">
              Nominal pembayaran:{" "}
              <strong className="text-efika-ink tabular-nums">{formatRupiah(amount)}</strong>
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2 text-amber-900">
            <p className="font-semibold">Gambar QRIS belum diunggah oleh Admin Studio.</p>
            <p className="text-[11.5px] leading-relaxed text-amber-800">
              Silakan pilih metode <strong>Transfer Bank {bankName}</strong> atau hubungi Admin via
              WhatsApp untuk mendapatkan kode QRIS.
            </p>
            <a
              href={waQrisUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" />
              Minta QRIS via WhatsApp Admin
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 flex items-start gap-2.5 text-xs text-efika-secondary">
      <MapPin className="h-4 w-4 text-efika-coral shrink-0 mt-0.5" strokeWidth={1.85} />
      <p className="leading-relaxed">
        Pembayaran tunai sebesar{" "}
        <strong className="text-efika-ink tabular-nums">{formatRupiah(amount)}</strong> dilakukan
        langsung di studio <strong>{bankHolder}</strong> dan akan diverifikasi langsung oleh Admin.
      </p>
    </div>
  );
}
