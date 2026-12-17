import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { PortfolioGallery } from "@/features/public-site/components/PortfolioGallery";

export const metadata: Metadata = {
  title: "Portofolio Karya Desain Visual & Kemasan",
  description:
    "Kumpulan studi kasus brand identity, desain kemasan retail, dan animasi 2D oleh Efika Creative Studio Bandung.",
  alternates: { canonical: "/portofolio" },
};

export default function PortfolioPage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-[72px] space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--pub-border)] pb-7 lg:flex-row lg:items-end">
          <div className="max-w-[780px] space-y-2.5">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
              [ 01 ] Portofolio Studio
            </p>
            <h1 className="text-3xl sm:text-[48px] font-bold tracking-[-0.035em] leading-[1.06] text-[var(--pub-ink)]">
              Ide menjadi nyata melalui desain yang{" "}
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                bermakna.
              </span>
            </h1>
            <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
              Kumpulan studi kasus lintas kategori identitas merek, kemasan retail, hingga
              animasi 2D yang telah dipublikasikan studio.
            </p>
          </div>

          <Link
            href="/ai"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
          >
            <Sparkles className="h-4 w-4 text-[#ff4632]" strokeWidth={2} />
            <span>Tanya Efika AI</span>
          </Link>
        </div>

        <PortfolioGallery />
      </section>
    </div>
  );
}
