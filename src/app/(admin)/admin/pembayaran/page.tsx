"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Lock, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { VerifyPaymentModal } from "@/features/admin-ops/components/VerifyPaymentModal";
import { useDemoState } from "@/lib/data/demo-store";
import type { PaymentRecord } from "@/lib/domain/types";
import { appEnv } from "@/lib/env";
import { buildDealLinkWaMessage, buildWhatsAppUrl, formatRupiah } from "@/lib/utils";

export default function AdminPaymentsPage() {
  const { state } = useDemoState();
  const [activePay, setActivePay] = useState<PaymentRecord | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          A-05 · Penawaran Tautan Khusus 01B, Verifikasi DP &amp; Pelunasan
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Penawaran &amp; Verifikasi Pembayaran Berjenjang
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-bold text-efika-ink">
            Daftar Tautan Khusus (`Page 01B`) &amp; Status SOP/NDA
          </h2>
          {state.quotations.map((qt) => {
            const dealUrl = `${appEnv.appUrl}/deal/${qt.dealToken}`;
            const waUrl = buildWhatsAppUrl(
              buildDealLinkWaMessage({
                clientName: qt.clientName,
                brandName: qt.brandName,
                serviceTitle: qt.serviceTitle,
                quotationCode: qt.code,
                dealUrl,
                dpAmount: qt.dpAmount,
              }),
            );
            return (
              <Card key={qt.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tabular-nums text-efika-blue">{qt.code}</span>
                  <div className="flex items-center gap-1.5">
                    {qt.ndaEnabled && <StatusBadge label="NDA" tone="coral" showDot={false} />}
                    <StatusBadge
                      label={qt.status === "verified" ? "DP Sah" : qt.status === "dp_submitted" ? "Bukti DP Masuk" : "Menunggu SOP/DP"}
                      tone={qt.status === "verified" ? "success" : "warning"}
                    />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold text-efika-ink">{qt.brandName}</p>
                  <p className="text-xs text-efika-secondary">
                    {qt.clientName} · Total <strong className="tabular-nums">{formatRupiah(qt.totalAmount)}</strong> (DP 50%:{" "}
                    <strong className="tabular-nums">{formatRupiah(qt.dpAmount)}</strong>)
                  </p>
                </div>
                <Link
                  href={`/deal/${qt.dealToken}`}
                  className="flex items-center gap-1.5 rounded-xl border border-efika-border bg-efika-canvas px-3 py-2 text-xs font-medium text-efika-blue hover:underline truncate"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  pay.efikacreative.id/deal/{qt.dealToken}
                </Link>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#15803D] px-3 text-xs font-semibold text-white hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Kirim Link via WA
                  </a>
                  <a
                    href={`/api/pdf/quotation/${qt.code}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                    PDF
                  </a>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-sm font-bold text-efika-ink">
            Antrean &amp; Riwayat Verifikasi Pembayaran (DP vs Pelunasan)
          </h2>
          {state.payments.map((pay) => {
            const isDp = pay.termType === "dp";
            return (
              <Card key={pay.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-efika-ink">{pay.code}</span>
                    <StatusBadge
                      label={
                        pay.status === "verified"
                          ? isDp
                            ? "DP 50% Sah"
                            : "Lunas 100% Terverifikasi"
                          : isDp
                            ? "Menunggu Verifikasi DP"
                            : "Menunggu Verifikasi Pelunasan"
                      }
                      tone={pay.status === "verified" ? "success" : "warning"}
                    />
                    <span className="text-[11px] text-efika-muted">
                      {pay.source === "deal_link_01b" ? "Dari Tautan 01B" : "Portal Klien C-05"}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-efika-ink">
                    {pay.brandName} · <span className="tabular-nums">{formatRupiah(pay.amount)}</span>
                  </p>
                  <p className="text-xs text-efika-secondary">
                    {pay.clientName} ({pay.method.toUpperCase()}) · Bukti: {pay.proofFileName ?? "Tunai Onsite"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {pay.status === "pending" ? (
                    <Button
                      variant={isDp ? "blue" : "whatsapp"}
                      size="sm"
                      onClick={() => setActivePay(pay)}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {isDp ? "Verifikasi DP & Auto-Buat Akun" : "Verifikasi Lunas & Buka Master .ZIP"}
                    </Button>
                  ) : (
                    <a
                      href={`/api/pdf/${isDp ? "receipt" : "invoice"}/${pay.receiptNumber ?? pay.code}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3.5 text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
                    >
                      <Download className="h-3.5 w-3.5 text-efika-blue" strokeWidth={1.75} />
                      {isDp ? "Cetak Kuitansi DP (PDF)" : "Cetak Invoice Lunas (PDF)"}
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <VerifyPaymentModal payment={activePay} onClose={() => setActivePay(null)} />
    </div>
  );
}
