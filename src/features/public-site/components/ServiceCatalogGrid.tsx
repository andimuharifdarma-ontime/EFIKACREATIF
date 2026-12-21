"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Clock, Search } from "lucide-react";
import type { ServiceItem } from "@/lib/domain/types";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";

const TABS = [
  { id: "all", label: "Semua" },
  { id: "Branding", label: "Branding" },
  { id: "Kemasan", label: "Kemasan" },
  { id: "Graphic Design", label: "Graphic Design" },
  { id: "2D Animation", label: "Animasi 2D" },
] as const;

export function ServiceCatalogGrid() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");

  useEffect(() => {
    let active = true;
    fetch("/api/public/catalog", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { services: [] }))
      .then((data) => {
        if (active) {
          setServices(Array.isArray(data.services) ? data.services : []);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((item) => {
      const matchTab = activeTab === "all" || item.category === activeTab;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [services, query, activeTab]);

  const adminWa = useStudioWaPhone();
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya ingin berdiskusi mengenai paket layanan desain visual untuk brand kami.",
    adminWa,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full max-w-[460px] items-center gap-2.5 rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-3.5 py-2.5 focus-within:border-[#ff4632]">
          <Search className="h-4 w-4 shrink-0 text-[var(--pub-muted)]" strokeWidth={1.85} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari layanan (Logo, Kemasan, Animasi 2D)..."
            aria-label="Cari layanan desain"
            className="w-full bg-transparent text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-4 py-2 text-[12.5px] transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "bg-[var(--pub-pill-bg)] font-semibold text-[var(--pub-pill-ink)]"
                  : "border border-[var(--pub-border)] bg-[var(--pub-surface)] font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loaded && filtered.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-10 text-center space-y-3">
          <p className="text-[18px] font-bold text-[var(--pub-ink)]">
            Katalog paket layanan sedang disiapkan oleh tim studio.
          </p>
          <p className="mx-auto max-w-lg text-[14px] leading-relaxed text-[var(--pub-secondary)]">
            Anda sudah dapat langsung mengajukan brief atau berdiskusi bersama tim kami untuk
            menyesuaikan kebutuhan desain brand Anda.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link
              href="/konsultasi"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
            >
              <span>Ajukan Brief</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--pub-border-strong)] px-5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632]"
            >
              <span>Hubungi WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map((svc) => (
            <div
              key={svc.id}
              id={svc.slug}
              className="flex flex-col justify-between gap-4 rounded-[18px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5"
            >
              <div className="space-y-3">
                <div className="h-[195px] w-full overflow-hidden rounded-[12px] bg-[var(--pub-surface-soft)]">
                  <img
                    src={svc.imageUrl}
                    alt={svc.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-[#ff4632]">{svc.category}</span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--pub-muted)]">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.85} />
                    {svc.durationLabel}
                  </span>
                </div>

                <h2 className="text-[20px] font-bold text-[var(--pub-ink)]">{svc.name}</h2>
                <p className="text-[13.5px] leading-[1.6] text-[var(--pub-secondary)]">
                  {svc.description}
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="h-px w-full bg-[var(--pub-border)]" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11.5px] text-[var(--pub-muted)]">Acuan Biaya Dasar</p>
                    <p className="text-[18px] font-bold text-[var(--pub-ink)] tabular-nums">
                      {formatRupiah(svc.basePrice)}
                    </p>
                  </div>

                  <Link
                    href={`/konsultasi?layanan=${encodeURIComponent(svc.name)}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--pub-pill-bg)] px-4 py-2.5 text-[13px] font-semibold text-[var(--pub-pill-ink)] transition-transform duration-150 active:scale-[0.97]"
                  >
                    <span>Diskusikan Layanan</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col justify-between gap-5 rounded-[20px] bg-[#1c1c1e] p-7 sm:flex-row sm:items-center">
        <div className="max-w-[720px] space-y-1.5">
          <h3 className="text-[20px] font-bold text-white">
            Butuh paket khusus lintas disiplin visual?
          </h3>
          <p className="text-[14px] leading-[1.55] text-[#a8a29e]">
            Diskusikan kebutuhan brand Anda langsung bersama tim studio kami via WhatsApp.
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#ff4632] px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-[#e53a27] transition-colors"
        >
          <span>Diskusi via WhatsApp</span>
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </a>
      </div>
    </div>
  );
}
