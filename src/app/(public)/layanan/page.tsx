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
        <div className="max-w-3xl space-y-2.5 border-b border-[var(--pub-border)] pb-7">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
            [ 01 ] Layanan Studio
          </p>
          <h1 className="text-3xl sm:text-[48px] font-bold tracking-[-0.035em] leading-[1.06] text-[var(--pub-ink)]">
            Layanan Desain &amp;{" "}
            <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
              Ruang Lingkup.
            </span>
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
