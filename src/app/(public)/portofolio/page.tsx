import Link from "next/link";
import { Sparkles } from "lucide-react";
import { PortfolioGallery } from "@/features/public-site/components/PortfolioGallery";

export default function PortfolioPage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[64px] space-y-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[860px] space-y-2">
            <span className="inline-flex items-center rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
              Showcase Portofolio SEO · 48 Karya Publik
            </span>
            <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--pub-ink)]">
              Ide menjadi nyata melalui desain yang bermakna.
            </h1>
            <p className="text-[14.5px] leading-[1.5] text-[var(--pub-secondary)]">
              Saring katalog karya berdasarkan kategori, sektor industri (F&amp;B, Pendidikan,
              Fashion), dan gaya desain tanpa perlu login.
            </p>
          </div>

          <Link
            href="/ai"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#fff1ee] px-[18px] py-[11px] text-[13.5px] font-semibold text-[#ff4632] hover:bg-[#ffe3de]"
          >
            <span>Tanya Rekomendasi ke AI</span>
            <Sparkles className="h-[15px] w-[15px]" strokeWidth={2} />
          </Link>
        </div>

        <PortfolioGallery />
      </section>
    </div>
  );
}
