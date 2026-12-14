import { ServiceCatalogGrid } from "@/features/public-site/components/ServiceCatalogGrid";

export default function ServicesPage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[64px] space-y-7">
        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
            Katalog Jasa Desain · Tanpa Login
          </span>
          <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--pub-ink)]">
            Jelajahi Layanan &amp; Patokan Harga Dasar
          </h1>
          <p className="max-w-3xl text-[15px] leading-[1.55] text-[var(--pub-secondary)]">
            Temukan cakupan kerja, estimasi durasi, dan patokan harga acuan sebelum memulai
            diskusi bersama tim Efika Creative.
          </p>
        </div>

        <ServiceCatalogGrid />
      </section>
    </div>
  );
}
