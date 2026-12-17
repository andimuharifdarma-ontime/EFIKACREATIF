import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPrisma } from "@/lib/db/prisma";
import { mapArticleRow } from "@/lib/db/workspace-mapper";

export const metadata: Metadata = {
  title: "Artikel & Jurnal Strategi Branding",
  description:
    "Panduan praktis identitas merek, desain kemasan retail, persiapan brief, dan strategi visual dari tim Efika Creative.",
  alternates: { canonical: "/artikel" },
};

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const prisma = getPrisma();
  const rows = prisma
    ? await prisma.article.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const articles = rows.map(mapArticleRow);
  const [featured, ...others] = articles;

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-[72px] space-y-8">
        <div className="max-w-3xl space-y-2.5 border-b border-[var(--pub-border)] pb-7">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
            [ 01 ] Jurnal Studio
          </p>
          <h1 className="text-3xl sm:text-[48px] font-bold tracking-[-0.035em] leading-[1.06] text-[var(--pub-ink)]">
            Catatan Strategi Visual &amp;{" "}
            <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
              Branding.
            </span>
          </h1>
          <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
            Pemikiran praktis seputar identitas merek, persiapan brief, kemasan produk, dan
            proses kreatif dari tim Efika Creative.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-12 text-center space-y-3">
            <p className="text-[18px] font-bold text-[var(--pub-ink)]">
              Belum ada artikel yang diterbitkan.
            </p>
            <p className="mx-auto max-w-md text-[14px] text-[var(--pub-secondary)]">
              Artikel edukasi branding dan panduan visual akan tampil di sini setelah diterbitkan
              melalui Portal Studio.
            </p>
          </div>
        ) : (
          <>
            {featured && (
              <Link
                href={`/artikel/${featured.slug}`}
                className="group flex flex-col gap-7 rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 lg:flex-row lg:items-center transition-colors hover:border-[var(--pub-border-strong)]"
              >
                <div className="h-[240px] sm:h-[300px] w-full shrink-0 overflow-hidden rounded-[14px] bg-[var(--pub-surface-soft)] lg:w-[520px]">
                  <img
                    src={featured.imageUrl}
                    alt={featured.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                  />
                </div>

                <div className="space-y-3.5">
                  <p className="text-[12px] font-semibold text-[#ff4632]">
                    {featured.category} · {featured.readMinutes} Menit Baca
                  </p>
                  <h2 className="text-2xl sm:text-[28px] font-bold leading-[1.22] tracking-[-0.015em] text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
                    {featured.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#ff4632]">
                    <span>Baca Artikel Lengkap</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            )}

            {others.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {others.map((article) => (
                  <Link
                    key={article.id}
                    href={`/artikel/${article.slug}`}
                    className="group flex flex-col justify-between gap-3 rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-4 transition-colors hover:border-[var(--pub-border-strong)]"
                  >
                    <div className="space-y-2.5">
                      <div className="h-[180px] w-full overflow-hidden rounded-[12px] bg-[var(--pub-surface-soft)]">
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <p className="text-[12px] font-semibold text-[#ff4632]">
                        {article.category} · {article.readMinutes} Menit Baca
                      </p>
                      <h3 className="text-[17px] font-bold leading-[1.3] text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-[13.5px] leading-[1.55] text-[var(--pub-secondary)]">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 text-[13px] font-semibold text-[#ff4632]">
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
