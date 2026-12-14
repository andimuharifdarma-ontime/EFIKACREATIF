"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { SEED_PORTFOLIOS } from "@/lib/data/seed-catalog";
import { cn } from "@/lib/utils";

const CATEGORY_TABS = [
  { id: "all", label: "Semua (48)" },
  { id: "Visual Brand Identity", label: "Logo & Identitas (14)" },
  { id: "Graphic Design & Kemasan", label: "Kemasan & Media Sosial (21)" },
  { id: "2D Animation & Motion", label: "Animasi 2D (6)" },
];

export function PortfolioGallery() {
  const [activeTab, setActiveTab] = useState("all");
  const [industry, setIndustry] = useState("all");

  const items = SEED_PORTFOLIOS.filter((item) => {
    if (!item.isPublished) return false;
    const matchTab = activeTab === "all" || item.serviceCategory === activeTab;
    const matchInd = industry === "all" || item.industry === industry;
    return matchTab && matchInd;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-[18px] space-y-3.5">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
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

        <div className="h-px w-full bg-[#e4ddd6]" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <label className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e4ddd6] bg-[#faf8f5] px-3 py-2 text-[12.5px] font-medium text-[#57534e]">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>Industri:</span>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="bg-transparent font-semibold text-[#1c1c1e] focus:outline-none cursor-pointer"
              >
                <option value="all">Semua</option>
                <option value="F&B">F&amp;B</option>
                <option value="Fashion & Beauty">Kecantikan &amp; Fashion</option>
                <option value="Pendidikan & Kesehatan">Pendidikan &amp; Kesehatan</option>
                <option value="Teknologi">Digital &amp; Lifestyle</option>
              </select>
            </label>
            <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e4ddd6] bg-[#faf8f5] px-3 py-2 text-[12.5px] font-medium text-[#57534e]">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.85} />
              Gaya: Editorial Minimalis
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e4ddd6] bg-[#faf8f5] px-3 py-2 text-[12.5px] font-medium text-[#57534e]">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.85} />
              Urutkan: Terbaru
            </span>
          </div>

          <p className="text-[12.5px] text-[#8a847d]">
            Menampilkan {items.length} karya pilihan teratas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/portofolio/${item.slug}`}
            className="group flex flex-col justify-between gap-2 rounded-[14px] border border-[#e4ddd6] bg-white p-[14px] transition-colors hover:border-[#d5cbc1]"
          >
            <div className="space-y-2">
              <div className="h-[175px] w-full overflow-hidden rounded-[10px] bg-[#f4ece6]">
                <img
                  src={item.imageUrl}
                  alt={item.clientBrand}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <span className="inline-flex rounded-[6px] bg-[#f4ece6] px-2.5 py-1 text-[11.5px] font-semibold text-[#57534e]">
                {item.tagLabel}
              </span>
              <h2 className="text-[17px] font-bold text-[#1c1c1e]">
                {item.clientBrand}
              </h2>
              <p className="text-[12px] text-[#8a847d]">{item.paletteLabel}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[13px] font-semibold text-[#ff4632]">
                Lihat Detail
              </span>
              <ArrowUpRight
                className="h-[15px] w-[15px] text-[#ff4632] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2}
              />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
