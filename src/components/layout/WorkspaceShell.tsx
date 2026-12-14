"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { resetDemoState } from "@/lib/data/demo-store";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

export type WorkspaceRoleTheme = "client" | "admin" | "studio";

interface WorkspaceShellProps {
  roleTheme: WorkspaceRoleTheme;
  roleLabel: string;
  userName: string;
  userMeta: string;
  navItems: WorkspaceNavItem[];
  headerRight?: ReactNode;
  children: ReactNode;
}

const THEME_CONFIG: Record<
  WorkspaceRoleTheme,
  {
    pillBg: string;
    activeItem: string;
    shortBadge: string;
  }
> = {
  client: {
    pillBg: "bg-[#ff4632] text-white",
    activeItem: "bg-[#ff4632] text-white font-bold",
    shortBadge: "Klien",
  },
  admin: {
    pillBg: "bg-[#0056f3] text-white",
    activeItem: "bg-[#0056f3] text-white font-bold",
    shortBadge: "Admin",
  },
  studio: {
    pillBg: "bg-[#ff8528] text-white",
    activeItem: "bg-[#ff8528] text-white font-bold",
    shortBadge: "Studio",
  },
};

export function WorkspaceShell({
  roleTheme,
  userName,
  userMeta,
  navItems,
  headerRight,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = THEME_CONFIG[roleTheme];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    resetDemoState();
    router.push("/login");
    router.refresh();
  }

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between p-5 gap-3">
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1">
          <Link href="/" onClick={onNavigate}>
            <EfikaLogo variant="dark" size="sm" />
          </Link>
          <span
            className={cn(
              "rounded-[6px] px-2.5 py-1 text-[11.5px] font-semibold leading-none",
              theme.pillBg,
            )}
          >
            {theme.shortBadge}
          </span>
        </div>

        <div className="h-px w-full bg-[#2e2e32]" />

        <nav className="space-y-1" aria-label="Navigasi workspace">
          {navItems.map((item) => {
            const isRoot =
              item.href === "/client" || item.href === "/admin" || item.href === "/studio";
            const active = isRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-[13px] transition-colors",
                  active
                    ? theme.activeItem
                    : "font-medium text-[#d6d3d1] hover:bg-white/6 hover:text-white",
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5">
        <div className="h-px w-full bg-[#2e2e32]" />
        <div className="rounded-[10px] bg-[#262629] p-3 space-y-0.5">
          <p className="truncate text-[12.5px] font-bold text-white">{userName}</p>
          <p className="truncate text-[11px] text-[#a8a29e]">{userMeta}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            void handleLogout();
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#2e2e32] bg-transparent px-3 py-2 text-[12px] font-semibold text-[#d6d3d1] hover:bg-white/6 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#faf8f5]">
      <aside className="hidden lg:flex lg:w-[236px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-[#1c1c1e]">
        {renderSidebarBody()}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-[#2e2e32] bg-[#1c1c1e] px-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu portal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-white"
            >
              <Menu className="h-4.5 w-4.5" strokeWidth={1.75} />
            </button>
            <EfikaLogo variant="dark" size="sm" />
          </div>
          {headerRight}
        </header>

        <main className="flex-1 px-5 py-6 sm:px-8 lg:pl-[36px] lg:pr-[44px] lg:py-[32px] max-w-[1260px] w-full mx-auto">
          {children}
        </main>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1C1C1E]/46 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="relative h-full w-[256px] max-w-[85vw] bg-[#1c1c1e] shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup menu portal"
              className="absolute right-3 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
            {renderSidebarBody(() => setDrawerOpen(false))}
          </div>
        </div>
      )}
    </div>
  );
}
