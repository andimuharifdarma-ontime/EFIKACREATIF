import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SEED_ARTICLES } from "@/lib/data/seed-catalog";

export default function ArticlesPage() {
  const [featured, ...others] = SEED_ARTICLES;

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[64px] space-y-7">
        <div className="space-y-2.5">
          <span className="inline-flex rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
            Wawasan &amp; Edukasi Desain · SEO Hub
          </span>
          <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--pub-ink)]">
            Artikel &amp; Panduan Strategi Visual
          </h1>
          <p className="max-w-3xl text-[15px] leading-[1.55] text-[var(--pub-secondary)]">
            Pelajari tips branding, persiapan brief desain, kemasan produk, dan hak cipta aset
            visual dari tim Efika Creative.
          </p>
        </div>

        {featured && (
          <Link
            href={`/artikel/${featured.slug}`}
            className="group flex flex-col gap-7 rounded-[18px] border border-[#e4ddd6] bg-white p-6 lg:flex-row lg:items-center transition-colors hover:border-[#d5cbc1]"
          >
            <div className="h-[240px] sm:h-[300px] w-full shrink-0 overflow-hidden rounded-[14px] bg-[#f4ece6] lg:w-[540px]">
              <img
                src={featured.imageUrl}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <div className="space-y-3.5">
              <span className="inline-flex rounded-[6px] bg-[#f4ece6] px-2.5 py-1 text-[11.5px] font-semibold text-[#57534e]">
                Artikel Pilihan · {featured.readMinutes} Menit Baca
              </span>
              <h2 className="text-2xl sm:text-[26px] font-bold leading-[1.25] tracking-[-0.01em] text-[#1c1c1e] group-hover:text-[#ff4632] transition-colors">
                {featured.title}
              </h2>
              <p className="text-[14.5px] leading-[1.55] text-[#57534e]">
                {featured.excerpt}
              </p>
              <span className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white">
                <span>Baca Artikel Lengkap</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </span>
            </div>
          </Link>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {others.map((article) => (
            <Link
              key={article.id}
              href={`/artikel/${article.slug}`}
              className="group flex flex-col justify-between gap-3 rounded-[14px] border border-[#e4ddd6] bg-white p-4 transition-colors hover:border-[#d5cbc1]"
            >
              <div className="space-y-2.5">
                <div className="h-[175px] w-full overflow-hidden rounded-[10px] bg-[#f4ece6]">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="text-[12px] font-semibold text-[#ff4632]">
                  {article.category} · {article.readMinutes} Menit Baca
                </p>
                <h3 className="text-[17px] font-bold leading-[1.3] text-[#1c1c1e] group-hover:text-[#ff4632] transition-colors">
                  {article.title}
                </h3>
                <p className="text-[13.5px] leading-[1.55] text-[#57534e]">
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
      </section>
    </div>
  );
}
