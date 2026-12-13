"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { Avatar } from "@/components/ui/Avatar";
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
    sidebarBg: string;
    sidebarBorder: string;
    logoVariant: "light" | "dark";
    badgeClass: string;
    activeItem: string;
    inactiveItem: string;
    footerBorder: string;
    userText: string;
    userSub: string;
    avatarTone: "coral" | "blue" | "orange";
  }
> = {
  client: {
    sidebarBg: "bg-[#FAF5F2]",
    sidebarBorder: "border-efika-border",
    logoVariant: "light",
    badgeClass: "bg-efika-coral-soft text-efika-coral border-[#ffd4ce]",
    activeItem: "bg-efika-coral text-white shadow-xs",
    inactiveItem: "text-efika-secondary hover:bg-white/80 hover:text-efika-ink",
    footerBorder: "border-efika-border",
    userText: "text-efika-ink",
    userSub: "text-efika-muted",
    avatarTone: "coral",
  },
  admin: {
    sidebarBg: "bg-efika-raisin",
    sidebarBorder: "border-white/10",
    logoVariant: "dark",
    badgeClass: "bg-efika-blue/20 text-[#93c5fd] border-efika-blue/40",
    activeItem: "bg-efika-blue text-white shadow-xs",
    inactiveItem: "text-white/75 hover:bg-white/8 hover:text-white",
    footerBorder: "border-white/10",
    userText: "text-white",
    userSub: "text-white/55",
    avatarTone: "blue",
  },
  studio: {
    sidebarBg: "bg-efika-studio",
    sidebarBorder: "border-white/10",
    logoVariant: "dark",
    badgeClass: "bg-efika-orange/20 text-[#fdba74] border-efika-orange/40",
    activeItem: "bg-efika-orange text-white shadow-xs",
    inactiveItem: "text-white/75 hover:bg-white/8 hover:text-white",
    footerBorder: "border-white/10",
    userText: "text-white",
    userSub: "text-white/55",
    avatarTone: "orange",
  },
};

export function WorkspaceShell({
  roleTheme,
  roleLabel,
  userName,
  userMeta,
  navItems,
  headerRight,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = THEME_CONFIG[roleTheme];

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-4 space-y-3">
        <Link href="/" onClick={onNavigate}>
          <EfikaLogo variant={theme.logoVariant} size="md" />
        </Link>
        <div>
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase",
              theme.badgeClass,
            )}
          >
            {roleLabel}
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1" aria-label="Navigasi workspace">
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
                "flex min-h-11 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active ? theme.activeItem : theme.inactiveItem,
              )}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                    active ? "bg-white/20 text-white" : "bg-black/10 text-current",
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={cn("border-t p-4 space-y-3", theme.footerBorder)}>
        <div className="flex items-center gap-3">
          <Avatar name={userName} tone={theme.avatarTone} size="md" />
          <div className="min-w-0">
            <p className={cn("truncate text-sm font-semibold", theme.userText)}>
              {userName}
            </p>
            <p className={cn("truncate text-xs", theme.userSub)}>{userMeta}</p>
          </div>
        </div>
        <Link
          href="/login"
          onClick={onNavigate}
          className={cn(
            "flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors",
            roleTheme === "client"
              ? "border-efika-border bg-white text-efika-secondary hover:text-efika-ink"
              : "border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white",
          )}
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          Ganti Peran / Keluar
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-efika-canvas">
      <aside
        className={cn(
          "hidden lg:flex lg:w-[256px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r",
          theme.sidebarBg,
          theme.sidebarBorder,
        )}
      >
        {renderSidebarBody()}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:hidden",
            theme.sidebarBg,
            theme.sidebarBorder,
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu portal"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-xl border",
                roleTheme === "client"
                  ? "border-efika-border bg-white text-efika-ink"
                  : "border-white/15 bg-white/5 text-white",
              )}
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <EfikaLogo variant={theme.logoVariant} size="sm" />
          </div>
          {headerRight}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 max-w-[1220px] w-full mx-auto">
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
          <div
            className={cn(
              "relative h-full w-[280px] max-w-[85vw] shadow-2xl border-r",
              theme.sidebarBg,
              theme.sidebarBorder,
            )}
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup menu portal"
              className={cn(
                "absolute right-3 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border",
                roleTheme === "client"
                  ? "border-efika-border bg-white text-efika-ink"
                  : "border-white/15 bg-white/10 text-white",
              )}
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
