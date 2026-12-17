"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { usePublicTheme } from "@/features/public-site/components/PublicThemeProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/artikel", label: "Artikel" },
  { href: "/ai", label: "Efika AI" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = usePublicTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 pointer-events-none px-4 pt-3.5 sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3">
        {/* Left Floating Frosted Studio Capsule (ATM Kretya / Keitoto) */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-glass)] py-1.5 pl-4 pr-2 shadow-[0_8px_30px_rgba(28,28,30,0.06)] backdrop-blur-xl transition-colors duration-300">
          <Link href="/" className="shrink-0 pr-2">
            <EfikaLogo variant={theme === "dark" ? "dark" : "light"} size="sm" />
          </Link>

          <span className="hidden md:block h-4 w-px bg-[var(--pub-border-strong)]" />

          <nav className="hidden md:flex items-center gap-1 px-1" aria-label="Navigasi publik">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[13px] transition-[background-color,color] duration-200",
                    active
                      ? "bg-[var(--pub-pill-bg)] font-semibold text-[var(--pub-pill-ink)]"
                      : "font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink)] transition-transform duration-150 active:scale-[0.95] hover:border-[var(--pub-border-strong)] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5 text-[#ff8528]" strokeWidth={2} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Right Minimal Primary CTA Only (Desktop) */}
        <div className="pointer-events-auto hidden md:flex items-center">
          <Link href="/konsultasi" className="efika-split-cta inline-flex items-center">
            <span className="inline-flex h-10 items-center rounded-full bg-[var(--pub-pill-bg)] px-5 text-[13px] font-semibold text-[var(--pub-pill-ink)] shadow-sm transition-colors">
              Mulai Proyek
            </span>
            <span className="efika-split-orb -ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#ff4632] text-white shadow-sm">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="pointer-events-auto flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema tampilan"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-glass)] text-[var(--pub-ink)] backdrop-blur-xl"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#ff8528]" strokeWidth={1.9} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.9} />
            )}
          </button>
          <Link
            href="/ai"
            aria-label="Buka Efika AI"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#ff4632]/25 bg-[var(--pub-glass)] text-[#ff4632] backdrop-blur-xl"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.9} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-glass)] text-[var(--pub-ink)] backdrop-blur-xl"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2.5 max-w-[1400px] rounded-[20px] border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] p-4 shadow-2xl space-y-1.5 md:hidden">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--pub-ink)] hover:bg-[var(--pub-surface-soft)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/konsultasi"
            onClick={() => setMobileOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#ff4632] px-5 py-3 text-sm font-semibold text-white"
          >
            Mulai Proyek
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      )}
    </header>
  );
}
