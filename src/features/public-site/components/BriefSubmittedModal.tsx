"use client";

import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildConsultationWaMessage, buildWhatsAppUrl, type ConsultationBriefPayload } from "@/lib/utils";

interface BriefSubmittedModalProps {
  open: boolean;
  onClose: () => void;
  leadCode: string;
  payload: ConsultationBriefPayload | null;
}

export function BriefSubmittedModal({
  open,
  onClose,
  leadCode,
  payload,
}: BriefSubmittedModalProps) {
  const adminWa = useStudioWaPhone();
  const waUrl = payload
    ? buildWhatsAppUrl(buildConsultationWaMessage(payload), adminWa)
    : buildWhatsAppUrl("Halo Admin Efika Creative, saya baru saja mengirim brief proyek.", adminWa);

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      badge={<StatusBadge label={`Tercatat · #${leadCode}`} tone="success" />}
      title="Pengajuan Brief Berhasil Tercatat!"
      subtitle="Tidak perlu melakukan pembayaran di tahap ini. Tim Admin kami akan meninjau brief Anda sebelum menyepakati penawaran."
      footer={
        <div className="flex w-full flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <Link
            href="/"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            Kembali ke Beranda
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-efika-coral px-5 text-sm font-semibold text-white hover:bg-efika-coral-hover"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
            Lanjut Diskusi di WhatsApp Admin
          </a>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#bbf7d0] bg-status-success-soft p-4 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-status-success mt-0.5" strokeWidth={1.75} />
          <div className="text-sm text-efika-ink space-y-1">
            <p className="font-semibold">Langkah Selanjutnya (Anti-Ribet):</p>
            <ol className="list-decimal pl-4 space-y-1 text-efika-secondary">
              <li>Klik tombol WhatsApp di bawah — seluruh isi brief Anda sudah terketik otomatis.</li>
              <li>Diskusi &amp; negosiasi langsung bersama Admin Efika Creative.</li>
              <li>
                <strong>Setelah sepakat (deal)</strong>, Admin akan mengirimkan{" "}
                <strong>Tautan Khusus Terpisah</strong> untuk persetujuan SOP &amp; DP 50%.
              </li>
            </ol>
          </div>
        </div>

        {payload && (
          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 text-xs text-efika-secondary space-y-1.5">
            <p className="font-semibold text-efika-ink">Ringkasan Brief Terkirim:</p>
            <p>
              <strong>PIC / Brand:</strong> {payload.picName} · {payload.brandName}
            </p>
            <p>
              <strong>Layanan:</strong> {payload.serviceCategory} ({payload.targetDuration})
            </p>
            <p>
              <strong>Estimasi Anggaran:</strong> {payload.budgetRange}
            </p>
          </div>
        )}
      </div>
    </ModalBlur>
  );
}
