import type { Metadata } from "next";
import { ServiceCatalogGrid } from "@/features/public-site/components/ServiceCatalogGrid";

export const metadata: Metadata = {
  title: "Layanan Desain Brand Identity, Kemasan & Animasi 2D",
  description:
    "Jelajahi layanan desain visual Efika Creative: Visual Brand Identity, Desain Kemasan Retail CMYK, Graphic Design, dan Animasi 2D di Bandung.",
  alternates: { canonical: "/layanan" },
};

export default function ServicesPage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-[72px] space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">Layanan Studio</p>
          <h1 className="text-3xl sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.12] text-[var(--pub-ink)]">
            Layanan Desain &amp; Ruang Lingkup Kerja
          </h1>
          <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
            Temukan disiplin visual, estimasi durasi, dan ruang lingkup pengerjaan sebelum
            memulai diskusi bersama tim Efika Creative.
          </p>
        </div>

        <ServiceCatalogGrid />
      </section>
    </div>
  );
}
