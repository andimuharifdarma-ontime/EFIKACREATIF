import type { Metadata } from "next";
import { PortfolioGallery } from "@/features/public-site/components/PortfolioGallery";

export const metadata: Metadata = {
  title: "Katalog Portofolio Karya",
  description:
    "Eksplorasi portofolio Visual Brand Identity, Kemasan, dan 2D Animation Efika Creative lintas industri tanpa perlu login.",
};

export default function PortofolioPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
          Showcase Portofolio · Terindeks SEO
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-efika-ink">
          Karya desain yang membantu brand tampil beda.
        </h1>
        <p className="text-base text-efika-secondary leading-relaxed">
          Saring berdasarkan industri (F&amp;B, Fashion &amp; Beauty, Pendidikan &amp; Kesehatan)
          untuk melihat studi kasus nyata sebelum berdiskusi dengan tim kami.
        </p>
      </div>

      <PortfolioGallery />
    </div>
  );
}
