"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { resetDemoState, useDemoState } from "@/lib/data/demo-store";
import { cn } from "@/lib/utils";

const CLIENT_NAV = [
  { href: "/client", label: "Overview" },
  { href: "/client/proyek", label: "Proyek Saya" },
  { href: "/client/revisi", label: "File & Revisi" },
  { href: "/client/pembayaran", label: "Pembayaran" },
  { href: "/client/jadwal", label: "Jadwal & Aktivitas" },
  { href: "/client/profil", label: "Profil & NDA" },
];

export default function ClientPortalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state } = useDemoState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = state.me?.fullName || "Klien Efika";
  const initials = displayName
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    resetDemoState();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[#e4ddd6] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-[64px]">
          <div className="flex items-center gap-2.5 shrink-0">
            <Link href="/client">
              <EfikaLogo variant="light" size="sm" />
            </Link>
            <span className="text-[12px] font-semibold text-[#ff4632]">· Portal Klien</span>
          </div>

          <nav className="hidden lg:flex items-center gap-[22px]" aria-label="Navigasi portal klien">
            {CLIENT_NAV.map((item) => {
              const active =
                item.href === "/client"
                  ? pathname === "/client"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "py-1.5 text-[13.5px] transition-colors whitespace-nowrap",
                    active
                      ? "font-bold text-[#ff4632]"
                      : "font-medium text-[#57534e] hover:text-[#1c1c1e]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              href="/client/profil"
              className="inline-flex items-center gap-2 rounded-full border border-[#e4ddd6] bg-[#faf8f5] py-[5px] pl-1.5 pr-3 hover:border-[#d5cbc1]"
            >
              <span className="inline-flex items-center justify-center rounded-full bg-[#ff4632] px-2 py-1 text-[11px] font-bold text-white leading-none">
                {initials}
              </span>
              <span className="text-[12.5px] font-semibold text-[#1c1c1e]">{displayName}</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Keluar dari Portal Klien"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e4ddd6] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#57534e] hover:text-[#1c1c1e] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.85} />
              Keluar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu portal klien"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white text-[#1c1c1e] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#e4ddd6] bg-white px-5 py-3 space-y-1 lg:hidden">
            {CLIENT_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#1c1c1e] hover:bg-[#faf8f5]"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void handleLogout();
              }}
              className="block w-full text-left rounded-lg px-3 py-2 text-xs font-semibold text-[#ff4632]"
            >
              Keluar
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 sm:px-8 lg:px-[64px] lg:py-[36px]">
        {children}
      </main>
    </div>
  );
}
