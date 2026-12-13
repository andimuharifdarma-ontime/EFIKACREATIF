"use client";

import type { ReactNode } from "react";
import {
  CalendarClock,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  MessageSquareDiff,
  ShieldCheck,
} from "lucide-react";
import { WorkspaceShell, type WorkspaceNavItem } from "@/components/layout/WorkspaceShell";
import { useDemoState } from "@/lib/data/demo-store";
import { DEMO_CLIENT_ID } from "@/features/client-portal/constants";

export default function ClientPortalLayout({ children }: { children: ReactNode }) {
  const { state } = useDemoState();
  const clientProjects = state.projects.filter((p) => p.clientId === DEMO_CLIENT_ID);
  const activeCount = clientProjects.filter((p) => p.status !== "selesai").length;
  const openRevisions = state.revisions.filter(
    (r) =>
      clientProjects.some((p) => p.id === r.projectId) && r.status !== "selesai",
  ).length;
  const unpaidCount = clientProjects.filter((p) => p.paymentStatus !== "paid_full").length;

  const navItems: WorkspaceNavItem[] = [
    {
      href: "/client",
      label: "Ringkasan",
      icon: <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />,
    },
    {
      href: "/client/proyek",
      label: "Proyek Saya",
      icon: <FolderKanban className="h-4 w-4" strokeWidth={1.75} />,
      badge: activeCount,
    },
    {
      href: "/client/revisi",
      label: "File & Revisi",
      icon: <MessageSquareDiff className="h-4 w-4" strokeWidth={1.75} />,
      badge: openRevisions > 0 ? openRevisions : undefined,
    },
    {
      href: "/client/pembayaran",
      label: "Pembayaran & Master",
      icon: <CreditCard className="h-4 w-4" strokeWidth={1.75} />,
      badge: unpaidCount > 0 ? unpaidCount : undefined,
    },
    {
      href: "/client/jadwal",
      label: "Jadwal Meeting",
      icon: <CalendarClock className="h-4 w-4" strokeWidth={1.75} />,
    },
    {
      href: "/client/profil",
      label: "Profil & NDA",
      icon: <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />,
    },
  ];

  return (
    <WorkspaceShell
      roleTheme="client"
      roleLabel="Portal Klien"
      userName="Andi Pratama"
      userMeta="Kopi Senja · Bloom · Solstice"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
}
