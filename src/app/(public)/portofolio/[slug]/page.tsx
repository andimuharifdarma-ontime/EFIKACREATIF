import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { SEED_PORTFOLIOS } from "@/lib/data/seed-catalog";
import { buildWhatsAppUrl } from "@/lib/utils";

const SWATCHES = [
  { name: "Espresso", hex: "#2c1e1a" },
  { name: "Terracotta", hex: "#c85a32" },
  { name: "Warm Oat", hex: "#efe6dc" },
  { name: "Cream", hex: "#faf8f5" },
];

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = SEED_PORTFOLIOS.find((p) => p.slug === slug);
  if (!item) notFound();

  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya tertarik dengan studi kasus ${item.clientBrand}. Boleh konsultasi penawaran serupa?`,
  );

  return (
    <div className="bg-[#faf8f5]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[48px] lg:pb-[64px] space-y-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[820px] space-y-2">
            <span className="inline-flex rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
              Studi Kasus · {item.tagLabel}
            </span>
            <h1 className="text-3xl sm:text-[38px] font-bold tracking-[-0.02em] leading-[1.15] text-[#1c1c1e]">
              {item.title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
            >
              <span>Chat WA Admin</span>
              <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </a>
            <Link
              href={`/konsultasi?layanan=${encodeURIComponent(item.serviceCategory)}`}
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
            >
              <span>Ajukan Penawaran Serupa</span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-[14px] border border-[#e4ddd6] bg-white p-5 sm:grid-cols-4">
          <div>
            <p className="text-[12px] text-[#8a847d]">Klien</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[#1c1c1e]">{item.clientBrand}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#8a847d]">Industri</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[#1c1c1e]">{item.industry}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#8a847d]">Durasi Pengerjaan</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[#1c1c1e]">
              18 Hari Kerja ({item.year})
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#8a847d]">Deliverables</p>
            <p className="mt-1 text-[14.5px] font-semibold text-[#1c1c1e]">
              {item.serviceCategory}
            </p>
          </div>
        </div>

        <div className="h-[280px] sm:h-[480px] w-full overflow-hidden rounded-[18px] bg-[#f4ece6]">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-6 rounded-[16px] border border-[#e4ddd6] bg-white p-7">
            <div className="space-y-3">
              <h2 className="text-[20px] font-bold text-[#1c1c1e]">
                Tantangan &amp; Pendekatan Desain
              </h2>
              <p className="text-[14.5px] leading-[1.6] text-[#57534e]">
                {item.challenge} {item.solution}
              </p>

              <div className="space-y-2 pt-2">
                <p className="text-[14px] font-bold text-[#1c1c1e]">Hasil Akhir (Deliverables)</p>
                {item.deliverables.map((d) => (
                  <p key={d} className="flex items-start gap-2 text-[13.5px] text-[#57534e]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4632]" strokeWidth={2.2} />
                    <span>{d}</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[13.5px] font-bold text-[#1c1c1e]">Palet Identitas Utama</p>
              <div className="grid grid-cols-4 gap-2.5">
                {SWATCHES.map((sw) => (
                  <div
                    key={sw.name}
                    className="flex flex-col items-center gap-1.5 rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] p-2.5"
                  >
                    <span
                      className="h-[22px] w-10 rounded-[6px] border border-black/10"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <span className="text-[11px] font-semibold text-[#1c1c1e]">{sw.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5">
            <div className="h-[260px] sm:h-[320px] w-full overflow-hidden rounded-[16px] bg-[#f4ece6]">
              <img
                src={item.secondaryImageUrl ?? item.imageUrl}
                alt={`Mockup pendukung ${item.clientBrand}`}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#e4ddd6] bg-[#f4ece6] p-[22px]">
              <div className="space-y-0.5">
                <p className="text-[16px] font-bold text-[#1c1c1e]">
                  Tertarik gaya visual seperti ini?
                </p>
                <p className="text-[13px] text-[#57534e]">
                  Estimasi mulai Rp 4.500.000 · Bebas login di awal
                </p>
              </div>
              <Link
                href="/konsultasi"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
              >
                <span>Ajukan Penawaran</span>
                <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
