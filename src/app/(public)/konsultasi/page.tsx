import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ConsultationForm } from "@/features/public-site/components/ConsultationForm";

export const metadata: Metadata = {
  title: "Form Pengajuan Brief Mandiri",
  description:
    "Ajukan kebutuhan desain brand Anda tanpa perlu membuat akun terlebih dahulu. Admin Efika Creative siap berdiskusi via WhatsApp.",
};

export default async function KonsultasiPage({
  searchParams,
}: {
  searchParams: Promise<{ layanan?: string }>;
}) {
  const { layanan } = await searchParams;

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 lg:py-16 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-efika-coral-soft px-3 py-1 text-xs font-semibold text-efika-coral">
          Alur 2 · Pengajuan Brief Mandiri (Tanpa Login)
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-efika-ink">
          Ceritakan kebutuhan desain brand Anda.
        </h1>
        <p className="text-base text-efika-secondary leading-relaxed">
          Tidak ada pembayaran pada tahap ini. Setelah brief terkirim, Anda dapat langsung
          melanjutkan diskusi harga &amp; jadwal melalui WhatsApp Admin.
        </p>
        <p className="inline-flex items-center gap-2 text-xs font-medium text-status-success">
          <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
          Tautan Khusus persetujuan SOP &amp; pembayaran DP 50% baru dikirim Admin setelah deal.
        </p>
      </div>

      <ConsultationForm defaultService={layanan} />
    </div>
  );
}
