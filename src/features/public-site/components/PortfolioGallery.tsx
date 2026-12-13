"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { useDemoState } from "@/lib/data/demo-store";
import { cn } from "@/lib/utils";

const INDUSTRIES = [
  "Semua",
  "F&B",
  "Fashion & Beauty",
  "Pendidikan & Kesehatan",
] as const;

interface PortfolioGalleryProps {
  compact?: boolean;
}

export function PortfolioGallery({ compact = false }: PortfolioGalleryProps) {
  const { state } = useDemoState();
  const [selectedIndustry, setSelectedIndustry] = useState<string>("Semua");
  const [query, setQuery] = useState("");

  const published = state.portfolios.filter((item) => item.isPublished);
  const filtered = published.filter((item) => {
    const matchesIndustry =
      selectedIndustry === "Semua" || item.industry === selectedIndustry;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.clientBrand.toLowerCase().includes(q) ||
      item.serviceCategory.toLowerCase().includes(q);
    return matchesIndustry && matchesQuery;
  });

  const displayList = compact ? filtered.slice(0, 4) : filtered;

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map((industry) => (
              <button
                key={industry}
                type="button"
                onClick={() => setSelectedIndustry(industry)}
                className={cn(
                  "min-h-10 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                  selectedIndustry === industry
                    ? "border-efika-coral bg-efika-coral text-white"
                    : "border-efika-border bg-white text-efika-secondary hover:border-efika-border-strong hover:text-efika-ink",
                )}
              >
                {industry}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-efika-muted"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari merek atau kategori..."
              aria-label="Cari portofolio"
              className="min-h-10 w-full rounded-full border border-efika-border bg-white pl-10 pr-4 text-sm text-efika-ink placeholder:text-efika-muted focus:border-efika-coral focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {displayList.map((item) => (
          <Link
            key={item.id}
            href={`/portofolio/${item.slug}`}
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-efika-border bg-white transition-all hover:border-efika-border-strong hover:shadow-md"
          >
            <div
              className="relative h-56 sm:h-64 p-6 flex flex-col justify-between overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${item.accentHex}16 0%, #F8ECE7 100%)`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-efika-ink border border-efika-border">
                  {item.industry}
                </span>
                <span className="text-xs font-semibold tabular-nums text-efika-secondary">
                  {item.year}
                </span>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/90 backdrop-blur-xs p-4 shadow-xs transition-transform duration-200 group-hover:scale-[1.02]">
                <p
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: item.accentHex }}
                >
                  {item.serviceCategory}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-efika-ink">
                  {item.clientBrand}
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold tracking-tight text-efika-ink group-hover:text-efika-coral transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-efika-secondary leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-efika-border pt-4 text-xs font-semibold text-efika-ink">
                <span>{item.deliverables.slice(0, 2).join(" · ")}</span>
                <span className="inline-flex items-center gap-1 text-efika-coral">
                  Lihat Studi Kasus
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
