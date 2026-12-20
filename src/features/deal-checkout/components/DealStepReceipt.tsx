"use client";

import Link from "next/link";
import { ArrowRight, Copy, Download, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { QuotationRecord } from "@/lib/domain/types";

interface DealStepReceiptProps {
  quotation: QuotationRecord;
  receiptCode?: string | null;
  ndaEnabled: boolean;
  tempPassword: string | null;
  existingPersonalAccount?: boolean;
  waConfirmUrl: string;
  copied: boolean;
  onCopy: () => void;
}

export function DealStepReceipt({
  quotation,
  receiptCode,
  ndaEnabled,
  tempPassword,
  existingPersonalAccount,
  waConfirmUrl,
  copied,
  onCopy,
}: DealStepReceiptProps) {
  const isVerified = quotation.status === "verified";
  const tokenParam = `?token=${encodeURIComponent(quotation.dealToken)}`;
  const pdfHref = receiptCode
    ? `/api/pdf/receipt/${encodeURIComponent(receiptCode)}${tokenParam}`
    : `/api/pdf/quotation/${encodeURIComponent(quotation.code)}${tokenParam}`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={
              isVerified
                ? "DP 50% Terverifikasi · Proyek Aktif"
                : "Konfirmasi DP 50% Terkirim · Menunggu Verifikasi Admin"
            }
            tone={isVerified ? "success" : "warning"}
          />
          {ndaEnabled && <StatusBadge label="NDA Aktif" tone="neutral" />}
        </div>
        <h2 className="text-2xl font-bold text-efika-ink">
          Terima kasih! Akun Portal Klien Anda langsung aktif dan siap dipakai.
        </h2>
        <p className="text-sm text-efika-secondary leading-relaxed">
          {isVerified
            ? "Pembayaran DP 50% telah diverifikasi sah dan brief proyek Anda sudah aktif di Portal Tim Desain. Anda bisa memantau progres dan meninjau draft langsung dari Portal Klien."
            : "Bukti DP 50% Anda sudah masuk ke antrean verifikasi Admin. Sambil menunggu konfirmasi, Anda sudah bisa langsung login ke Portal Klien menggunakan kredensial di samping."}
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            <Download className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />
            {receiptCode ? "Unduh Kuitansi DP (PDF)" : "Unduh Ringkasan Quotation (PDF)"}
          </a>
          <a
            href={waConfirmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            <MessageCircle className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
            Konfirmasi ke WA Admin
          </a>
        </div>
      </Card>

      <Card tone="warm" className="lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2 text-status-success">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
          <h3 className="text-base font-bold text-efika-ink">
            Akun Portal Klien Otomatis Aktif!
          </h3>
        </div>

        <div className="rounded-xl border border-efika-border bg-white p-4 space-y-2 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-efika-muted">Email Login</p>
            <p className="font-semibold text-efika-ink">{quotation.clientEmail}</p>
          </div>
          <div className="pt-2 border-t border-efika-border">
            <p className="text-[11px] uppercase tracking-wider text-efika-muted">
              {existingPersonalAccount
                ? "Status Kata Sandi"
                : "Password Sementara (1× Pakai)"}
            </p>
            <p className="mt-0.5 text-lg font-extrabold tracking-wider tabular-nums text-efika-coral">
              {tempPassword
                ? tempPassword
                : existingPersonalAccount
                  ? "Gunakan kata sandi pribadi Anda"
                  : "Menyiapkan kredensial..."}
            </p>
          </div>
        </div>

        <p className="text-xs text-efika-secondary leading-relaxed">
          {existingPersonalAccount ? (
            <>
              Email ini sudah pernah terdaftar di Portal Klien. Silakan masuk menggunakan kata
              sandi pribadi Anda (atau klik <strong>Lupa Kata Sandi</strong> jika lupa).
            </>
          ) : (
            <>
              Simpan password sementara di atas. Saat login pertama kali, sistem akan langsung
              mengarahkan Anda untuk <strong>membuat password pribadi baru</strong>.
            </>
          )}
        </p>

        <div className="space-y-2.5 pt-1">
          <Button variant="outline" className="w-full" onClick={onCopy}>
            <Copy className="h-4 w-4" strokeWidth={1.75} />
            {copied
              ? "Kredensial Tersalin!"
              : tempPassword
                ? "Salin Email & Password Sementara"
                : "Salin Email Login"}
          </Button>
          <Link
            href={
              existingPersonalAccount
                ? `/login?email=${encodeURIComponent(quotation.clientEmail)}`
                : `/login?email=${encodeURIComponent(quotation.clientEmail)}&firstLogin=1`
            }
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-efika-coral px-4 text-sm font-semibold text-white hover:bg-efika-coral-hover"
          >
            {existingPersonalAccount ? "Masuk ke Portal Klien" : "Login & Buat Password Baru"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </Card>
    </div>
  );
}
