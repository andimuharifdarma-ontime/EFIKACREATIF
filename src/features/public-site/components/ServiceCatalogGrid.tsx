"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Clock, Search } from "lucide-react";
import { SEED_SERVICES } from "@/lib/data/seed-catalog";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";

const TABS = [
  { id: "all", label: "Semua (6)" },
  { id: "Branding", label: "Branding" },
  { id: "Kemasan", label: "Kemasan" },
  { id: "Graphic Design", label: "Graphic Design" },
  { id: "2D Animation", label: "Animasi 2D" },
] as const;

export function ServiceCatalogGrid() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_SERVICES.filter((item) => {
      const matchTab = activeTab === "all" || item.category === activeTab;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [query, activeTab]);

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya butuh paket khusus lintas layanan desain visual. Boleh diskusi sebentar?",
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full max-w-[480px] items-center gap-2.5 rounded-[10px] border border-[#e4ddd6] bg-white px-3.5 py-2.5 focus-within:border-[#ff4632]">
          <Search className="h-4 w-4 shrink-0 text-[#8a847d]" strokeWidth={1.85} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari layanan cepat (Logo, Kemasan, Poster, Animasi 2D)..."
            aria-label="Cari layanan desain"
            className="w-full bg-transparent text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-3.5 py-2 text-[12.5px] transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "bg-[#1c1c1e] font-semibold text-white"
                  : "border border-[#e4ddd6] bg-white font-medium text-[#57534e] hover:text-[#1c1c1e]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-2">
        {filtered.map((svc) => (
          <div
            key={svc.id}
            id={svc.slug}
            className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#e4ddd6] bg-white p-5"
          >
            <div className="space-y-3">
              <div className="h-[185px] w-full overflow-hidden rounded-[12px] bg-[#f4ece6]">
                <img
                  src={svc.imageUrl}
                  alt={svc.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
                  {svc.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8a847d]">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.85} />
                  {svc.durationLabel}
                </span>
              </div>

              <h2 className="text-[20px] font-bold text-[#1c1c1e]">{svc.name}</h2>
              <p className="text-[13.5px] leading-[1.55] text-[#57534e]">
                {svc.description}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="h-px w-full bg-[#e4ddd6]" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11.5px] text-[#8a847d]">Patokan Harga Dasar</p>
                  <p className="text-[18px] font-bold text-[#1c1c1e] tabular-nums">
                    {formatRupiah(svc.basePrice)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/portofolio"
                    className="inline-flex items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
                  >
                    Lihat Contoh
                  </Link>
                  <Link
                    href={`/konsultasi?layanan=${encodeURIComponent(svc.name)}`}
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
                  >
                    <span>Pilih Layanan</span>
                    <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-5 rounded-[18px] bg-[#1c1c1e] p-7 sm:flex-row sm:items-center">
        <div className="max-w-[760px] space-y-1.5">
          <h3 className="text-[20px] font-bold text-white">
            Butuh paket khusus lintas layanan?
          </h3>
          <p className="text-[14px] leading-[1.5] text-[#a8a29e]">
            Diskusikan kebutuhan proyek Anda langsung lewat WhatsApp Admin — tanpa perlu mengisi
            formulir berulang.
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
        >
          <span>Diskusi via WhatsApp</span>
          <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </a>
      </div>
    </div>
  );
}
