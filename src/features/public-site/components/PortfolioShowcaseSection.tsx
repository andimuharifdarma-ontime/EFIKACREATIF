import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const MASONRY_WORKS = [
  {
    slug: "kopi-senja-roastery",
    title: "Kopi Senja Roastery",
    tags: ["#brand-identity", "#packaging", "#f&b"],
    image: "/images/figma/hero-showreel-kopi-senja.png",
    spanClass: "md:col-span-2 h-[320px] sm:h-[420px]",
    badge: "Featured · 2026",
  },
  {
    slug: "bloom-skincare-essentials",
    title: "Bloom Botanical Skincare",
    tags: ["#packaging", "#botanical", "#retail"],
    image: "/images/figma/pf-bloom-skincare.png",
    spanClass: "md:col-span-1 h-[320px] sm:h-[420px]",
  },
  {
    slug: "dapoer-rasa-nusantara",
    title: "Dapoer Rasa Nusantara",
    tags: ["#label-system", "#f&b", "#cmyk"],
    image: "/images/figma/pf-dapoer-rasa.png",
    spanClass: "md:col-span-1 h-[300px] sm:h-[360px]",
  },
  {
    slug: "nutrify-2d-campaign",
    title: "Nutrify 2D Campaign",
    tags: ["#2d-animation", "#explainer", "#motion"],
    image: "/images/figma/pf-nutrify-2d.png",
    spanClass: "md:col-span-1 h-[300px] sm:h-[360px]",
    badge: "Motion 60s",
  },
  {
    slug: "luna-studio-fashion",
    title: "Luna Studio Collateral",
    tags: ["#fashion", "#collateral", "#editorial"],
    image: "/images/figma/pf-luna-studio.png",
    spanClass: "md:col-span-1 h-[300px] sm:h-[360px]",
  },
];

export function PortfolioShowcaseSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-[72px] lg:py-20 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex rounded-full border border-[var(--pub-border)] px-3 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
            Karya Pilihan · Hover untuk Detail
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
            Portofolio lintas industri yang terukur hasilnya.
          </h2>
        </div>

        <Link
          href="/portofolio"
          className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
        >
          <span>Eksplorasi 48 karya</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {MASONRY_WORKS.map((work) => (
          <Link
            key={work.slug}
            href={`/portofolio/${work.slug}`}
            className={`group relative overflow-hidden rounded-[22px] border border-[var(--pub-border)] bg-[#18181b] ${work.spanClass}`}
          >
            <img
              src={work.image}
              alt={work.title}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
            />

            {work.badge && (
              <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                {work.badge}
              </span>
            )}

            <span className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1c1c1e] opacity-0 scale-75 shadow-md transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:scale-100">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </span>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-16 opacity-90 sm:opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <p className="text-[19px] font-bold tracking-tight text-white">
                {work.title}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {work.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
