"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/artikel", label: "Artikel" },
  { href: "/ai", label: "Efika AI", icon: true },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const waGeneralUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya tertarik dengan layanan desain visual di website Efika Creative. Boleh konsultasi sebentar?",
  );

  return (
    <header className="sticky top-0 z-40 border-b border-efika-border bg-efika-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Beranda Efika Creative">
          <EfikaLogo variant="light" size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi utama">
          {PUBLIC_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-efika-coral-soft text-efika-coral font-semibold"
                    : "text-efika-secondary hover:bg-efika-linen-soft hover:text-efika-ink",
                )}
              >
                {item.icon && <Sparkles className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center rounded-full border border-efika-border bg-white px-4 py-2 text-sm font-semibold text-efika-ink hover:border-efika-border-strong hover:bg-efika-linen-soft transition-colors"
          >
            Portal Klien
          </Link>
          <a
            href={waGeneralUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-efika-coral px-4.5 py-2 text-sm font-semibold text-white hover:bg-efika-coral-hover transition-colors"
          >
            Konsultasi WA
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Buka menu navigasi"
          className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-xl border border-efika-border bg-white text-efika-ink"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-[#1C1C1E]/46 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="ml-auto flex h-full w-[300px] max-w-[85vw] flex-col bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-efika-border pb-4">
              <EfikaLogo variant="light" size="sm" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-efika-border text-efika-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-1.5">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-3.5 py-3 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
              >
                Beranda
              </Link>
              {PUBLIC_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-3 text-sm font-medium text-efika-secondary hover:bg-efika-linen-soft hover:text-efika-ink"
                >
                  {item.icon && <Sparkles className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />}
                  {item.label}
                </Link>
              ))}
              <Link
                href="/konsultasi"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-3.5 py-3 text-sm font-medium text-efika-secondary hover:bg-efika-linen-soft hover:text-efika-ink"
              >
                Ajukan Brief Mandiri
              </Link>
            </div>
            <div className="mt-auto space-y-2.5 border-t border-efika-border pt-4">
              <Link
                href="/login"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-11 w-full items-center justify-center rounded-xl border border-efika-border text-sm font-semibold text-efika-ink"
              >
                Masuk Portal Klien
              </Link>
              <a
                href={waGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-efika-coral text-sm font-semibold text-white"
              >
                Konsultasi WhatsApp
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
