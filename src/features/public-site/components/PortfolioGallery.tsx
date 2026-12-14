"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { PortfolioItem } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const DOCK_TABS = [
  { id: "all", label: "Semua" },
  { id: "Visual Brand Identity", label: "Brand Identity" },
  { id: "Graphic Design & Kemasan", label: "Packaging & Graphic" },
  { id: "2D Animation & Motion", label: "2D Motion" },
];

export function PortfolioGallery() {
  const [allItems, setAllItems] = useState<PortfolioItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    let active = true;
    fetch("/api/public/catalog", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { portfolios: [] }))
      .then((data) => {
        if (active) {
          setAllItems(Array.isArray(data.portfolios) ? data.portfolios : []);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const items = allItems.filter(
    (item) =>
      item.isPublished &&
      (activeTab === "all" || item.serviceCategory === activeTab),
  );

  if (loaded && allItems.length === 0) {
    return (
      <div className="rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-12 text-center space-y-3">
        <p className="text-[19px] font-bold text-[var(--pub-ink)]">
          Belum ada studi kasus portofolio yang dipublikasikan.
        </p>
        <p className="mx-auto max-w-lg text-[14px] leading-relaxed text-[var(--pub-secondary)]">
          Karya yang telah selesai dan bebas NDA akan tayang otomatis di halaman ini setelah
          dipublikasikan oleh Tim Studio.
        </p>
        <div className="pt-2">
          <Link
            href="/konsultasi"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
          >
            <span>Mulai Diskusi Proyek</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pb-20 space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => {
          const isLead = idx === 0 && activeTab === "all";
          return (
            <Link
              key={item.id}
              href={`/portofolio/${item.slug}`}
              className={cn(
                "group relative overflow-hidden rounded-[20px] border border-[var(--pub-border)] bg-[#18181b]",
                isLead ? "sm:col-span-2 h-[320px] sm:h-[400px]" : "h-[300px] sm:h-[340px]",
              )}
            >
              <img
                src={item.imageUrl}
                alt={item.clientBrand}
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
              />

              <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                {item.serviceCategory}
              </span>

              <span className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1c1c1e] opacity-0 scale-95 shadow-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:opacity-100 group-hover:scale-100">
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </span>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-14">
                <p className="text-[18px] font-bold text-white">{item.clientBrand}</p>
                <p className="mt-0.5 text-[12px] text-white/75">
                  {item.industry} · {item.year}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {allItems.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 max-w-[92vw]">
          <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-glass)] p-1.5 shadow-xl backdrop-blur-xl">
            {DOCK_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-semibold transition-colors cursor-pointer",
                  activeTab === tab.id
                    ? "bg-[#ff4632] text-white"
                    : "text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
