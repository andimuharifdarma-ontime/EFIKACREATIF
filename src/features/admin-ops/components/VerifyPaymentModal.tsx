"use client";

import { useState } from "react";
import { CheckCircle2, LockOpen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import {
  calculateDesignerIncentive,
  generateTempPassword,
  shouldAutoCreateClientAccount,
} from "@/lib/domain/business-rules";
import type { PaymentRecord } from "@/lib/domain/types";
import { formatRupiah } from "@/lib/utils";

interface VerifyPaymentModalProps {
  payment: PaymentRecord | null;
  onClose: () => void;
}

export function VerifyPaymentModal({ payment, onClose }: VerifyPaymentModalProps) {
  const { state, update } = useDemoState();
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  if (!payment) return null;

  const isDp = payment.termType === "dp";
  const existingAccount = state.profiles.some(
    (p) => p.email.toLowerCase() === payment.clientEmail.toLowerCase(),
  );
  const willAutoCreate = shouldAutoCreateClientAccount(payment.termType, existingAccount);

  function handleVerify() {
    if (!payment) return;
    const receipt = isDp
      ? `KWT-2026-${payment.code.slice(-3)}`
      : `INV-2026-${payment.code.slice(-3)}`;
    const tempPw = generateTempPassword("EFK");

    update((prev) => {
      const updatedPayments = prev.payments.map((p) =>
        p.id === payment.id
          ? { ...p, status: "verified" as const, receiptNumber: receipt }
          : p,
      );

      let updatedProfiles = prev.profiles;
      if (willAutoCreate) {
        updatedProfiles = [
          {
            id: `usr-${Date.now()}`,
            fullName: payment.clientName,
            email: payment.clientEmail,
            phoneWa: "+62 813-9901-2233",
            companyName: payment.brandName,
            role: "client",
            mustChangePassword: true,
            isActive: true,
            accountStatusLabel: "Aktif · Wajib Ganti PW Awal",
          },
          ...prev.profiles,
        ];
      }

      const updatedProjects = prev.projects.map((prj) => {
        if (prj.code !== payment.projectCode && prj.quotationCode !== payment.quotationCode) {
          return prj;
        }
        if (isDp) {
          return { ...prj, status: "berjalan" as const, paymentStatus: "dp_verified" as const };
        }
        return {
          ...prj,
          progressPct: 100,
          status: "selesai" as const,
          paymentStatus: "paid_full" as const,
          masterZipUrl: `/api/projects/${prj.id}/download-master`,
          figmaMasterUrl: "https://www.figma.com/design/sgdT05T5jcxNTThXyTSOVU/EFIKA-CREATIF",
          driveFinalUrl: `https://drive.google.com/drive/folders/efika-${prj.code.toLowerCase()}`,
        };
      });

      const updatedIncentives = !isDp
        ? prev.incentives.map((inc) =>
            inc.projectCode === payment.projectCode
              ? {
                  ...inc,
                  bonusAmount: calculateDesignerIncentive(inc.projectValue, inc.percentage),
                  status: "siap_cair" as const,
                }
              : inc,
          )
        : prev.incentives;

      return {
        ...prev,
        payments: updatedPayments,
        profiles: updatedProfiles,
        projects: updatedProjects,
        incentives: updatedIncentives,
        auditLogs: [
          {
            id: `log-${Date.now()}`,
            actorName: "Bagus Vilio",
            role: "admin",
            action: isDp
              ? `Memverifikasi DP 50% (${receipt})${willAutoCreate ? " & Auto-Create Akun Klien" : ""}`
              : `Memverifikasi Pelunasan 100% (${receipt}), membuka Master .ZIP & memicu Insentif Tim`,
            entityCode: payment.projectCode ?? payment.quotationCode,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      };
    });

    setDoneMsg(
      isDp
        ? willAutoCreate
          ? `DP Sah! Kuitansi ${receipt} terbit, Akun Portal Klien otomatis dibuat (PW Sementara: ${tempPw}), dan brief diteruskan ke Portal Tim Desain.`
          : `DP Sah! Kuitansi ${receipt} terbit dan brief diteruskan ke Portal Tim Desain (akun klien sudah ada sebelumnya).`
        : `Pelunasan 100% Sah! Invoice ${receipt} terbit, Master File .ZIP/Figma/Drive resmi TERBUKA di Portal Klien, dan Insentif Tim Desain berubah menjadi Siap Cair.`,
    );
  }

  return (
    <ModalBlur
      open={Boolean(payment)}
      onClose={() => {
        setDoneMsg(null);
        onClose();
      }}
      badge={
        <StatusBadge
          label={isDp ? "Verifikasi DP 50% (Awal)" : "Verifikasi Pelunasan 50% (Lunas 100%)"}
          tone={isDp ? "blue" : "success"}
        />
      }
      title={
        isDp
          ? `Verifikasi DP 50% — ${payment.brandName}`
          : `Verifikasi Lunas & Buka Master .ZIP — ${payment.brandName}`
      }
      subtitle={`Transaksi ${payment.code} · Nominal ${formatRupiah(payment.amount)} (${payment.method.toUpperCase()})`}
      footer={
        doneMsg ? (
          <Button
            variant="blue"
            size="sm"
            className="ml-auto"
            onClick={() => {
              setDoneMsg(null);
              onClose();
            }}
          >
            Selesai
          </Button>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button variant={isDp ? "blue" : "whatsapp"} size="sm" onClick={handleVerify}>
              {isDp ? (
                <>
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                  {willAutoCreate ? "Verifikasi DP & Auto-Buat Akun" : "Verifikasi DP Sah"}
                </>
              ) : (
                <>
                  <LockOpen className="h-4 w-4" strokeWidth={1.75} />
                  Verifikasi Lunas &amp; Buka Master .ZIP
                </>
              )}
            </Button>
          </>
        )
      }
    >
      {doneMsg ? (
        <div className="rounded-2xl border border-[#bbf7d0] bg-status-success-soft p-4 flex items-start gap-3 text-sm text-efika-ink">
          <CheckCircle2 className="h-5 w-5 text-status-success shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="leading-relaxed">{doneMsg}</p>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-1.5 text-xs text-efika-secondary">
            <p>
              <strong>Bukti Bayar:</strong> {payment.proofFileName ?? "Dicatat Tunai Onsite"}
            </p>
            <p>
              <strong>Sumber Transaksi:</strong>{" "}
              {payment.source === "deal_link_01b"
                ? "Masuk dari Tautan Khusus 01B"
                : payment.source === "client_portal"
                  ? "Portal Klien (C-05)"
                  : "Input Tunai Onsite Admin"}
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
                    ? "Otomatis membuat Akun Portal Klien + Password Sementara (wajib ganti di D-05)."
                    : "Klien sudah memiliki akun aktif — tidak membuat akun ganda."}
                </li>
                <li>Meneruskan brief proyek otomatis ke <strong>Portal Tim Desain (T-01)</strong>.</li>
              </ul>
            ) : (
              <ul className="list-disc pl-4 space-y-1 text-xs text-efika-secondary">
                <li>Terbitkan <strong>Invoice Lunas 100% (PDF)</strong>.</li>
                <li>
                  Otomatis membuka kunci unduh <strong>Master File .ZIP / Figma / Drive</strong> di
                  Portal Klien (`C-06`).
                </li>
                <li>
                  Memicu <strong>Incentive Engine (FR-10)</strong> agar insentif Rupiah Tim Desain
                  berstatus <strong>Siap Cair</strong>.
                </li>
                <li><strong>Tidak</strong> membuat atau mereset akun klien.</li>
              </ul>
            )}
          </div>
        </div>
      )}
    </ModalBlur>
  );
}
