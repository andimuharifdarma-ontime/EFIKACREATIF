import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SEED_ARTICLES } from "@/lib/data/seed-catalog";

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = SEED_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-[780px] px-4 py-12 sm:px-6 lg:py-16 space-y-8">
      <Link
        href="/artikel"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-efika-secondary hover:text-efika-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Kembali ke Artikel
      </Link>

      <header className="space-y-3 border-b border-efika-border pb-6">
        <p className="text-xs font-semibold text-efika-coral">
          {article.category} · {article.readMinutes} menit baca · {article.publishedAt}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-efika-ink leading-tight">
          {article.title}
        </h1>
        <p className="text-sm font-medium text-efika-muted">{article.authorName}</p>
      </header>

      <div className="space-y-5 text-base text-efika-ink/90 leading-[1.75]">
        {article.content.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      <Card tone="warm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-base font-bold text-efika-ink">
            Siap merancang identitas brand Anda?
          </p>
          <p className="text-sm text-efika-secondary">
            Mulai dari konsultasi singkat bersama tim Efika Creative tanpa perlu login.
          </p>
        </div>
        <Link
          href="/konsultasi"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-efika-coral px-5 text-sm font-semibold text-white hover:bg-efika-coral-hover"
        >
          Ajukan Brief
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      </Card>
    </article>
  );
}
