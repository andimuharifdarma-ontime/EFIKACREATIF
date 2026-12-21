import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getPrisma } from "@/lib/db/prisma";
import { getPublicStudioWaPhone } from "@/lib/db/studio-contact";
import { mapPortfolioRow } from "@/lib/db/workspace-mapper";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prisma = getPrisma();
  const row = prisma
    ? await prisma.portfolioShowcase.findFirst({ where: { slug, isPublished: true } })
    : null;
  if (!row) notFound();

  const item = mapPortfolioRow(row);
  const adminWa = await getPublicStudioWaPhone();
  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya tertarik dengan studi kasus ${item.clientBrand}. Boleh diskusi lebih lanjut?`,
    adminWa,
  );

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-[72px] space-y-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[820px] space-y-2">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">
              Studi Kasus · {item.serviceCategory}
            </p>
            <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.14] text-[var(--pub-ink)]">
              {item.title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632]"
            >
              <span>Diskusi via WA</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </a>
            <Link
              href={`/konsultasi?layanan=${encodeURIComponent(item.serviceCategory)}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ff4632] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
            >
              <span>Ajukan Brief Serupa</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5 sm:grid-cols-4">
          <div>
            <p className="text-[12px] text-[var(--pub-muted)]">Klien</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[var(--pub-ink)]">{item.clientBrand}</p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--pub-muted)]">Industri</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[var(--pub-ink)]">{item.industry}</p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--pub-muted)]">Tahun</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[var(--pub-ink)]">{item.year}</p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--pub-muted)]">Disiplin</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[var(--pub-ink)]">{item.serviceCategory}</p>
          </div>
        </div>

        <div className="h-[280px] sm:h-[500px] w-full overflow-hidden rounded-[20px] bg-[var(--pub-surface-soft)]">
          <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
        </div>

        <div className="rounded-[18px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-7 space-y-4">
          <h2 className="text-[20px] font-bold text-[var(--pub-ink)]">
            Ringkasan &amp; Pendekatan Desain
          </h2>
          <p className="text-[15px] leading-[1.65] text-[var(--pub-secondary)]">{item.summary}</p>
          {item.deliverables.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-[14px] font-bold text-[var(--pub-ink)]">Deliverables</p>
              {item.deliverables.map((d) => (
                <p key={d} className="flex items-start gap-2 text-[14px] text-[var(--pub-secondary)]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4632]" strokeWidth={2.2} />
                  <span>{d}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
