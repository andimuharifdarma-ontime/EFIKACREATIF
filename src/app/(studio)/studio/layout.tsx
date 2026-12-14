"use client";

import type { ReactNode } from "react";
import {
  Award,
  Calendar,
  CheckSquare,
  FolderKanban,
  Globe,
  Layers,
  MessageSquareText,
} from "lucide-react";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import { useDemoState } from "@/lib/data/demo-store";

export default function StudioLayout({ children }: { children: ReactNode }) {
  const { state } = useDemoState();
  const openRevisions = state.revisions.filter((r) => r.status !== "selesai").length;

  const navItems: WorkspaceNavItem[] = [
    { href: "/studio", label: "Proyek Bersama", icon: <FolderKanban className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/studio/tugas", label: "Tugas Saya", icon: <CheckSquare className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/studio/file", label: "File & Versi", icon: <Layers className="h-4 w-4" strokeWidth={1.75} /> },
    {
      href: "/studio/revisi",
      label: "Revisi Klien",
      icon: <MessageSquareText className="h-4 w-4" strokeWidth={1.75} />,
      badge: openRevisions || undefined,
    },
    { href: "/studio/kalender", label: "Kalender Deadline", icon: <Calendar className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/studio/insentif", label: "Insentif Rupiah", icon: <Award className="h-4 w-4" strokeWidth={1.75} /> },
    { href: "/studio/publikasi", label: "Publikasi SEO", icon: <Globe className="h-4 w-4" strokeWidth={1.75} /> },
  ];

  return (
    <WorkspaceShell
      roleTheme="studio"
      roleLabel="Studio · Tim Desain"
      userName={state.me?.fullName || "Tim Desain Efika"}
      userMeta={
        state.me?.role === "creative_director"
          ? "Creative Director (Akses Plotting PIC)"
          : state.me?.email || "Studio Desain"
      }
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
}
