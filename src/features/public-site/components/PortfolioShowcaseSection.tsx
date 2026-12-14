import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const FEATURED_WORKS = [
  {
    slug: "kopi-senja-roastery",
    title: "Kopi Senja Roastery",
    subtitle: "Brand Identity & Kemasan · F&B · 2026",
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    slug: "bloom-skincare-essentials",
    title: "Bloom Botanical Skincare",
    subtitle: "Packaging & Visual System · Kecantikan · 2026",
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    slug: "dapoer-rasa-nusantara",
    title: "Dapoer Rasa Nusantara",
    subtitle: "Label Kemasan & Identitas · F&B · 2025",
    image: "/images/figma/pf-dapoer-rasa.png",
  },
  {
    slug: "nutrify-2d-campaign",
    title: "Nutrify 2D Campaign",
    subtitle: "2D Animation & Social Media · Kesehatan · 2026",
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

export function PortfolioShowcaseSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[56px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-[800px] space-y-1.5">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">
            Karya Pilihan (SEO Showcase)
          </p>
          <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.15] text-[#1c1c1e]">
            Portofolio lintas industri F&amp;B, Kecantikan, hingga Edukasi.
          </h2>
        </div>

        <Link
          href="/portofolio"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] transition-colors hover:bg-[#f4ece6]"
        >
          <span>Eksplorasi 48 Karya</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {FEATURED_WORKS.map((work) => (
          <Link
            key={work.slug}
            href={`/portofolio/${work.slug}`}
            className="group flex flex-col gap-3"
          >
            <div className="h-[240px] sm:h-[340px] w-full overflow-hidden rounded-[18px] bg-[#f4ece6]">
              <img
                src={work.image}
                alt={work.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <h3 className="truncate text-[18px] font-bold text-[#1c1c1e] group-hover:text-[#ff4632] transition-colors">
                  {work.title}
                </h3>
                <p className="truncate text-[13px] text-[#8a847d]">{work.subtitle}</p>
              </div>
              <ArrowUpRight
                className="h-[18px] w-[18px] shrink-0 text-[#ff4632] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2}
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
