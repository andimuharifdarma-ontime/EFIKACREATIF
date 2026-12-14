"use client";

import { useState } from "react";
import { CheckCircle2, Copy, ExternalLink, LockOpen, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { shouldAutoCreateClientAccount } from "@/lib/domain/business-rules";
import type { PaymentRecord } from "@/lib/domain/types";
import { formatRupiah } from "@/lib/utils";

interface VerifyPaymentModalProps {
  payment: PaymentRecord | null;
  onClose: () => void;
}

export function VerifyPaymentModal({ payment, onClose }: VerifyPaymentModalProps) {
  const { state } = useDemoState();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    message: string;
    tempPassword?: string | null;
    clientEmail?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!payment) return null;

  const isDp = payment.termType === "dp";
  const existingAccount = state.profiles.some(
    (p) => p.email.toLowerCase() === payment.clientEmail.toLowerCase(),
  );
  const willAutoCreate = shouldAutoCreateClientAccount(payment.termType, existingAccount);

  async function handleDecision(decision: "verified" | "rejected") {
    if (!payment) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: payment.id, decision }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses verifikasi.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      if (decision === "rejected") {
        setResult({
          message: "Bukti pembayaran ditolak. Klien diminta mengunggah ulang bukti yang valid.",
        });
      } else {
        setResult({
          message: isDp
            ? `DP 50% terverifikasi sah (${data.receiptNumber}). Proyek ${data.createdProjectCode || ""} aktif dan diteruskan ke Tim Desain.`
            : `Pelunasan 100% terverifikasi sah (${data.receiptNumber}). Master File .ZIP resmi terbuka di Portal Klien dan insentif tim siap cair.`,
          tempPassword: data.generatedTempPassword,
          clientEmail: data.clientEmail,
        });
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalBlur
      open={Boolean(payment)}
      onClose={() => {
        setResult(null);
        setError("");
        onClose();
      }}
      badge={
        <StatusBadge
          label={isDp ? "Verifikasi DP 50%" : "Verifikasi Pelunasan 100%"}
          tone={isDp ? "blue" : "success"}
        />
      }
      title={
        isDp
          ? `Verifikasi DP 50% — ${payment.brandName}`
          : `Verifikasi Lunas & Buka Master File — ${payment.brandName}`
      }
      subtitle={`Transaksi ${payment.code} · Nominal ${formatRupiah(payment.amount)} (${payment.method.toUpperCase()})`}
      footer={
        result ? (
          <Button
            variant="blue"
            size="sm"
            className="ml-auto"
            onClick={() => {
              setResult(null);
              onClose();
            }}
          >
            Selesai
          </Button>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={submitting}
              onClick={() => void handleDecision("rejected")}
            >
              <XCircle className="h-4 w-4 text-red-600" strokeWidth={1.75} />
              Tolak Bukti
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Batal
              </Button>
              <Button
                variant={isDp ? "blue" : "whatsapp"}
                size="sm"
                disabled={submitting}
                onClick={() => void handleDecision("verified")}
              >
                {isDp ? (
                  <>
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                    {willAutoCreate ? "Verifikasi DP & Auto-Buat Akun" : "Verifikasi DP Sah"}
                  </>
                ) : (
                  <>
                    <LockOpen className="h-4 w-4" strokeWidth={1.75} />
                    Verifikasi Lunas &amp; Buka Master
                  </>
                )}
              </Button>
            </div>
          </div>
        )
      }
    >
      {result ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#bbf7d0] bg-status-success-soft p-4 flex items-start gap-3 text-sm text-efika-ink">
            <CheckCircle2 className="h-5 w-5 text-status-success shrink-0 mt-0.5" strokeWidth={1.75} />
            <p className="leading-relaxed">{result.message}</p>
          </div>

          {result.tempPassword && result.clientEmail && (
            <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-2 text-xs">
              <p className="font-bold text-efika-ink">
                Kredensial Sementara Klien (Kirim via WhatsApp):
              </p>
              <p>
                Email: <strong>{result.clientEmail}</strong>
              </p>
              <p>
                Password Sementara: <strong className="font-mono">{result.tempPassword}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Email: ${result.clientEmail}\nPassword Sementara: ${result.tempPassword}`,
                  );
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-efika-blue-soft px-3 py-1.5 font-semibold text-efika-blue cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Kredensial Tersalin" : "Salin Kredensial"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-2 text-xs text-efika-secondary">
            <p>
              <strong>Bukti Pembayaran:</strong>{" "}
              {payment.proofUrl ? (
                <a
                  href={payment.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-efika-blue hover:underline"
                >
                  Lihat File Bukti ({payment.proofFileName || "Lampiran"})
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                payment.proofFileName ?? "Tunai Onsite"
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-efika-border bg-white p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-efika-muted">
              Aksi Otomatis Sistem Setelah Konfirmasi:
            </p>
            {isDp ? (
              <ul className="list-disc pl-4 space-y-1 text-xs text-efika-secondary">
                <li>Terbitkan <strong>Kuitansi DP PDF</strong> resmi.</li>
                <li>
                  {willAutoCreate
                    ? "Otomatis membuat Akun Portal Klien + Password Sementara 1× pakai."
                    : "Klien sudah memiliki akun aktif — proyek baru otomatis terhubung."}
                </li>
                <li>Meneruskan brief proyek otomatis ke Portal Tim Desain.</li>
              </ul>
            ) : (
              <ul className="list-disc pl-4 space-y-1 text-xs text-efika-secondary">
                <li>Terbitkan <strong>Invoice Lunas 100% (PDF)</strong>.</li>
                <li>Membuka kunci unduh <strong>Master File .ZIP</strong> di Portal Klien.</li>
                <li>Mengubah status insentif desainer terkait menjadi <strong>Siap Cair</strong>.</li>
              </ul>
            )}
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
      )}
    </ModalBlur>
  );
}
