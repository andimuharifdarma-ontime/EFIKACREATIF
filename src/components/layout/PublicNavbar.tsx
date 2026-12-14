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
  { href: "/login", label: "Portal Klien" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = usePublicTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--pub-border)] bg-[var(--pub-glass)] backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-[72px]">
        <Link href="/" className="shrink-0">
          <EfikaLogo variant={theme === "dark" ? "dark" : "light"} size="md" />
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
                  "relative py-2 text-[14px] font-medium transition-colors",
                  active
                    ? "text-[var(--pub-ink)] font-semibold"
                    : "text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute left-1/2 -bottom-0.5 h-[2.5px] -translate-x-1/2 rounded-full bg-[#ff4632] transition-all duration-300",
                    active ? "w-4 opacity-100" : "w-0 opacity-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink)] transition-all duration-200 hover:border-[var(--pub-border-strong)] active:scale-95 cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#ff8528]" strokeWidth={1.9} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.9} />
            )}
          </button>

          <Link
            href="/konsultasi"
            className="efika-split-cta inline-flex items-center transition-transform"
          >
            <span className="inline-flex h-10 items-center rounded-full bg-[var(--pub-pill-bg)] px-5 text-[13.5px] font-semibold text-[var(--pub-pill-ink)] transition-colors">
              Mulai Proyek
            </span>
            <span className="efika-split-orb -ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#ff4632] text-white shadow-xs">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema tampilan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink)]"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ff4632]/12 text-[#ff4632]"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.9} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] text-[var(--pub-ink)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--pub-border)] bg-[var(--pub-bg)] px-5 py-4 space-y-2 md:hidden">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--pub-ink)] hover:bg-[var(--pub-surface)]"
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
