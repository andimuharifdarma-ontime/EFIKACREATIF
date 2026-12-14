"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/artikel", label: "Artikel" },
  { href: "/ai", label: "Efika AI" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4ddd6] bg-[#faf8f5]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-[80px]">
        <Link href="/" className="shrink-0">
          <EfikaLogo variant="light" size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi publik">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "py-1 text-[14px] font-medium transition-colors",
                  active
                    ? "text-[#ff4632] font-semibold"
                    : "text-[#57534e] hover:text-[#1c1c1e]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] transition-colors hover:bg-[#f4ece6]"
          >
            Portal Klien
          </Link>
          <Link
            href="/konsultasi"
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#e53a27]"
          >
            <span>Mulai Proyek</span>
            <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/ai"
            aria-label="Buka Efika AI"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#fff1ee] text-[#ff4632]"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.85} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white text-[#1c1c1e]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.85} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#e4ddd6] bg-[#faf8f5] px-5 py-4 space-y-2 md:hidden">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1c1c1e] hover:bg-white"
            >
              {item.label}
            </Link>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-xs font-semibold text-[#1c1c1e]"
            >
              Portal Klien
            </Link>
            <Link
              href="/konsultasi"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1 rounded-[10px] bg-[#ff4632] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Mulai Proyek
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
