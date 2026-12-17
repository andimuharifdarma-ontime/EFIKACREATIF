import type { Metadata } from "next";
import { ConsultationForm } from "@/features/public-site/components/ConsultationForm";

export const metadata: Metadata = {
  title: "Konsultasi & Pengajuan Brief Desain",
  description:
    "Kirim ringkasan kebutuhan brand, kemasan, atau animasi 2D Anda kepada tim Efika Creative Studio untuk memulai diskusi.",
  alternates: { canonical: "/konsultasi" },
};

export default async function ConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ layanan?: string }>;
}) {
  const { layanan } = await searchParams;

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-[72px] space-y-8">
        <div className="max-w-3xl space-y-2.5 border-b border-[var(--pub-border)] pb-7">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
            [ 01 ] Konsultasi &amp; Brief
          </p>
          <h1 className="text-3xl sm:text-[48px] font-bold tracking-[-0.035em] leading-[1.06] text-[var(--pub-ink)]">
            Ceritakan Kebutuhan{" "}
            <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
              Brand Anda.
            </span>
          </h1>
          <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
            Bagikan ringkasan brand, target waktu, dan lampiran referensi jika ada. Tim kami akan
            meninjau brief Anda dan menghubungi Anda untuk berdiskusi.
          </p>
        </div>

        <ConsultationForm initialService={layanan} />
      </section>
    </div>
  );
}
