import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const BENTO_DISCIPLINES = [
  {
    id: "brand",
    title: "Visual Brand Identity",
    priceMeta: "Mulai Rp 4.500.000 · 14–21 Hari",
    description:
      "Logo utama & turunan, sistem warna resmi, tipografi, hingga Brand Guidelines siap cetak.",
    tags: ["Visual identity", "Brand book PDF", "Stationery kit"],
    image: "/images/figma/svc-brand-identity.png",
    accent: "#ff4632",
    href: "/layanan#visual-brand-identity",
    mark: (
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="14" height="14" rx="4" fill="#ff4632" />
        <rect x="18" y="2" width="14" height="14" rx="7" fill="#ff4632" fillOpacity="0.32" />
        <rect x="2" y="18" width="30" height="14" rx="5" fill="#ff4632" />
      </svg>
    ),
  },
  {
    id: "packaging",
    title: "Graphic & Packaging",
    priceMeta: "Mulai Rp 1.800.000 · 7–14 Hari",
    description:
      "Kemasan retail CMYK siap cetak, 3D mockup presentasi, konten media sosial, dan collateral bisnis.",
    tags: ["Packaging die-line", "Social media kit", "Print CMYK"],
    image: "/images/figma/svc-graphic-packaging.png",
    accent: "#0056f3",
    href: "/layanan#desain-kemasan-retail",
    mark: (
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <path d="M17 2L31 10V24L17 32L3 24V10L17 2Z" fill="#0056f3" />
        <path d="M17 17L31 10L17 2L3 10L17 17Z" fill="#93c5fd" />
      </svg>
    ),
  },
  {
    id: "motion",
    title: "2D Animation & Motion",
    priceMeta: "Mulai Rp 3.500.000 · 10–18 Hari",
    description:
      "Video explainer produk 60 detik, karakter orisinal 2D, dan bumper motion untuk kampanye digital.",
    tags: ["2D Explainer", "Character design", "Reels motion"],
    image: "/images/figma/svc-2d-animation.png",
    accent: "#ff8528",
    href: "/layanan#2d-animation",
    mark: (
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <circle cx="12" cy="17" r="10" fill="#ff8528" />
        <path d="M19 8L32 17L19 26V8Z" fill="#ff8528" fillOpacity="0.55" />
      </svg>
    ),
  },
];

export function ServiceBandSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-[72px] lg:py-20 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex rounded-full border border-[var(--pub-border)] px-3 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
            Layanan Inti Studio
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
            Tiga disiplin visual yang dirancang strategis.
          </h2>
        </div>

        <Link
          href="/layanan"
          className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
        >
          <span>Lihat katalog &amp; harga dasar</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[var(--pub-surface)] grid grid-cols-1 divide-y divide-[var(--pub-border)] lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
        {BENTO_DISCIPLINES.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex flex-col justify-between gap-6 p-7 sm:p-8 transition-colors hover:bg-[var(--pub-surface-soft)]/60"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="transition-transform duration-300 group-hover:scale-105">
                  {item.mark}
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--pub-border)] text-[var(--pub-ink)] transition-all duration-300 group-hover:border-transparent group-hover:bg-[#ff4632] group-hover:text-white group-hover:rotate-12">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-[22px] font-bold tracking-tight text-[var(--pub-ink)]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[var(--pub-secondary)]">
                  {item.description}
                </p>
                <p className="text-[12.5px] font-semibold tabular-nums" style={{ color: item.accent }}>
                  {item.priceMeta}
                </p>
              </div>

              <div className="h-[136px] w-full overflow-hidden rounded-[14px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--pub-border)] bg-[var(--pub-bg)] px-3 py-1 text-[11.5px] font-medium text-[var(--pub-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
