import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";
import { PortfolioGallery } from "@/features/public-site/components/PortfolioGallery";
import { SEED_ARTICLES } from "@/lib/data/seed-catalog";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ServiceBandSection />

      <section className="mx-auto max-w-[1280px] px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
              [ 02 ] Karya Pilihan
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-efika-ink">
              Portofolio lintas industri yang terukur hasilnya.
            </h2>
          </div>
          <Link
            href="/portofolio"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-efika-border-strong bg-white px-5 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            Eksplor Semua Karya
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
        <PortfolioGallery compact />
      </section>

      <ProcessBentoSection />

      <section className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
              [ 03 ] Edukasi &amp; Strategi Visual
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
              Artikel terbaru dari tim studio kami.
            </h2>
          </div>
          <Link
            href="/artikel"
            className="text-sm font-semibold text-efika-coral hover:underline inline-flex items-center gap-1"
          >
            Baca semua artikel
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {SEED_ARTICLES.map((article) => (
            <Link
              key={article.id}
              href={`/artikel/${article.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-efika-border bg-white p-6 hover:border-efika-border-strong transition-colors"
            >
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-efika-coral">
                  {article.category} · {article.readMinutes} menit baca
                </span>
                <h3 className="text-lg font-bold tracking-tight text-efika-ink leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm text-efika-secondary leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <p className="mt-5 pt-4 border-t border-efika-border text-xs font-semibold text-efika-ink">
                {article.authorName}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
