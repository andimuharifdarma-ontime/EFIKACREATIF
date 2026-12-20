"use client";

import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  FolderKanban,
  Inbox,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import { useDemoState } from "@/lib/data/demo-store";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { state } = useDemoState();
  const pendingPayments = state.payments.filter((p) => p.status === "pending").length;
  const newLeads = state.leads.filter((l) => l.status === "baru").length;
  const pendingMeetings = state.meetings.filter((m) => m.status === "menunggu").length;

  const navItems: WorkspaceNavItem[] = [
    { href: "/admin", label: "Ringkasan", icon: <LayoutGrid className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/leads", label: "Leads & Deal", icon: <Inbox className="h-4 w-4" strokeWidth={1.75} />, badge: newLeads || undefined },
    { href: "/admin/klien", label: "Data Klien", icon: <Users className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/proyek", label: "Proyek & Delivery", icon: <FolderKanban className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/pembayaran", label: "Penawaran & Bayar", icon: <Wallet className="h-4 w-4" strokeWidth={1.75} />, badge: pendingPayments || undefined },
    { href: "/admin/jadwal", label: "Jadwal & Log", icon: <Calendar className="h-4 w-4" strokeWidth={1.75} />, badge: pendingMeetings || undefined },
    { href: "/admin/konten", label: "Portofolio & Artikel", icon: <BookOpen className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/insentif", label: "Tarif & Insentif", icon: <Award className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/akun", label: "Kelola Akun", icon: <ShieldCheck className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/admin/pengaturan", label: "Pengaturan", icon: <Settings className="h-4 w-4" strokeWidth={1.75} /> },
  ];

  return (
    <WorkspaceShell
      roleTheme="admin"
      roleLabel="Admin · Operasional"
      userName={state.me?.fullName || "Admin Efika Creative"}
      userMeta={state.me?.email || "Operasional Studio"}
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
}
