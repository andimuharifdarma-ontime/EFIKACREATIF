import Link from "next/link";
import { ArrowRight, Film, Layers, PenTool } from "lucide-react";

const STUDIO_DISCIPLINES = [
  {
    code: "01 · Visual Brand Identity",
    description:
      "Logo utama & turunan, panduan warna resmi, tipografi, dan Brand Guidelines siap cetak.",
    meta: "Mulai Rp 4.500.000 · 14–21 Hari Kerja",
    image: "/images/figma/svc-brand-identity.png",
    icon: Layers,
    href: "/layanan#visual-brand-identity",
  },
  {
    code: "02 · Graphic & Packaging Design",
    description:
      "Desain kemasan retail, konten media sosial, poster promosi, hingga collateral bisnis.",
    meta: "Mulai Rp 1.800.000 · 7–14 Hari Kerja",
    image: "/images/figma/svc-graphic-packaging.png",
    icon: PenTool,
    href: "/layanan#graphic-design",
  },
  {
    code: "03 · 2D Animation & Motion",
    description:
      "Video explainer produk, bumper sosial media, dan animasi karakter kampanye digital.",
    meta: "Mulai Rp 3.500.000 · 10–18 Hari Kerja",
    image: "/images/figma/svc-2d-animation.png",
    icon: Film,
    href: "/layanan#2d-animation",
  },
];

export function ServiceBandSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-[80px] lg:py-[48px] space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-[760px] space-y-1.5">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">Layanan Inti Studio</p>
          <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.15] text-[#1c1c1e]">
            Tiga disiplin visual yang dirancang strategis.
          </h2>
        </div>

        <Link
          href="/layanan"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] transition-colors hover:bg-[#f4ece6]"
        >
          <span>Lihat Katalog &amp; Harga Dasar</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>
      </div>

      <div className="border-t border-[#e4ddd6]">
        {STUDIO_DISCIPLINES.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.code}
              href={item.href}
              className="group flex flex-col justify-between gap-5 border-b border-[#e4ddd6] py-5 transition-colors hover:bg-[#f4ece6]/40 sm:px-2 lg:flex-row lg:items-center lg:py-4"
            >
              <div className="flex items-start gap-4 max-w-[820px]">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#f4ece6] text-[#ff4632]">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-[20px] sm:text-[22px] font-bold leading-snug text-[#1c1c1e] group-hover:text-[#ff4632] transition-colors">
                    {item.code}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-[#57534e]">
                    {item.description}
                  </p>
                  <p className="text-[12.5px] font-semibold text-[#ff4632]">
                    {item.meta}
                  </p>
                </div>
              </div>

              <div className="h-[160px] w-full shrink-0 overflow-hidden rounded-[14px] bg-[#f4ece6] sm:h-[132px] lg:w-[320px]">
                <img
                  src={item.image}
                  alt={item.code}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
