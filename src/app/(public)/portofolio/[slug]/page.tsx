import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SEED_PORTFOLIOS } from "@/lib/data/seed-catalog";
import { buildWhatsAppUrl } from "@/lib/utils";

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = SEED_PORTFOLIOS.find((p) => p.slug === slug);
  if (!item) notFound();

  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya melihat studi kasus "${item.title}" dan tertarik membuat proyek serupa untuk brand kami.`,
  );

  return (
    <article className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 lg:py-16 space-y-8">
      <Link
        href="/portofolio"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-efika-secondary hover:text-efika-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Kembali ke Portofolio
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-efika-coral-soft px-3 py-1 text-efika-coral">
            {item.industry}
          </span>
          <span className="rounded-full border border-efika-border bg-white px-3 py-1 text-efika-secondary">
            {item.serviceCategory}
          </span>
          <span className="text-efika-muted tabular-nums">Tahun {item.year}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-efika-ink leading-tight">
          {item.title}
        </h1>
        <p className="text-base sm:text-lg text-efika-secondary leading-relaxed">
          {item.summary}
        </p>
      </header>

      <div
        className="rounded-3xl border border-efika-border p-8 sm:p-12 min-h-[260px] flex flex-col justify-between"
        style={{
          background: `linear-gradient(135deg, ${item.accentHex}1F 0%, #F8ECE7 100%)`,
        }}
      >
        <span className="text-xs font-bold uppercase tracking-wider text-efika-secondary">
          Client Brand Showcase
        </span>
        <div className="space-y-2">
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-efika-ink">
            {item.clientBrand}
          </p>
          <p className="text-sm text-efika-secondary">
            Deliverables: {item.deliverables.join(" · ")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-2">
          <h2 className="text-base font-bold text-efika-ink">Tantangan Awal</h2>
          <p className="text-sm text-efika-secondary leading-relaxed">{item.challenge}</p>
        </Card>
        <Card className="space-y-2">
          <h2 className="text-base font-bold text-efika-ink">Solusi Desain Efika</h2>
          <p className="text-sm text-efika-secondary leading-relaxed">{item.solution}</p>
        </Card>
      </div>

      <Card tone="warm" className="space-y-4">
        <h2 className="text-base font-bold text-efika-ink">Aset yang Dihasilkan</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {item.deliverables.map((del) => (
            <div key={del} className="flex items-center gap-2 text-sm text-efika-ink">
              <CheckCircle2 className="h-4 w-4 text-status-success shrink-0" strokeWidth={1.75} />
              <span>{del}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-4 border-t border-efika-border">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#15803D] px-5 text-sm font-semibold text-white hover:bg-[#166534]"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
            Konsultasi Proyek Serupa via WA
          </a>
          <Link
            href={`/konsultasi?layanan=${encodeURIComponent(item.serviceCategory)}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-efika-coral px-5 text-sm font-semibold text-white hover:bg-efika-coral-hover"
          >
            Ajukan Brief Mandiri
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </Card>
    </article>
  );
}
