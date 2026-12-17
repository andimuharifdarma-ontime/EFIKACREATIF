"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { usePublicTheme } from "@/features/public-site/components/PublicThemeProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/portofolio", label: "Karya" },
  { href: "/layanan", label: "Layanan" },
  { href: "/artikel", label: "Jurnal" },
  { href: "/ai", label: "Efika AI" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = usePublicTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[var(--pub-glass)] backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-14">
        <Link href="/" className="shrink-0">
          <EfikaLogo variant={theme === "dark" ? "dark" : "light"} size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Navigasi publik">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 text-[13.5px] transition-colors",
                  active
                    ? "font-semibold text-[var(--pub-ink)]"
                    : "font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="efika-nav-active-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#ff4632]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--pub-secondary)] hover:text-[var(--pub-ink)] transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#ff8528]" strokeWidth={1.8} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>

          <Link
            href="/konsultasi"
            className="group inline-flex items-center gap-1 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
          >
            <span>Mulai Proyek</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema tampilan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--pub-ink)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#ff8528]" strokeWidth={1.8} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--pub-ink)]"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--pub-border)] bg-[var(--pub-bg)] px-5 py-4 space-y-1 md:hidden">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-[15px] font-medium text-[var(--pub-ink)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/konsultasi"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-1.5 pt-2 text-[15px] font-semibold text-[#ff4632]"
          >
            <span>Mulai Proyek</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      )}
    </header>
  );
}
