import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SEED_ARTICLES } from "@/lib/data/seed-catalog";

export const metadata: Metadata = {
  title: "Artikel Edukasi & Strategi Visual",
  description:
    "Panduan branding, desain kemasan UMKM, dan workflow desain profesional dari tim Efika Creative.",
};

export default function ArtikelPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
          Artikel Edukasi · SEO Insight
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-efika-ink">
          Wawasan branding &amp; desain praktis untuk pemilik bisnis.
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {SEED_ARTICLES.map((article) => (
          <Link
            key={article.id}
            href={`/artikel/${article.slug}`}
            className="group flex flex-col justify-between rounded-3xl border border-efika-border bg-white p-7 hover:border-efika-border-strong transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-efika-coral">
                <span>{article.category}</span>
                <span className="text-efika-muted">{article.readMinutes} menit baca</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-efika-ink group-hover:text-efika-coral transition-colors">
                {article.title}
              </h2>
              <p className="text-sm text-efika-secondary leading-relaxed">
                {article.excerpt}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-efika-border pt-4 text-xs font-semibold text-efika-ink">
              <span>{article.authorName}</span>
              <ArrowUpRight className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
