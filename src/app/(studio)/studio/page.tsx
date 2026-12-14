"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { useDemoState } from "@/lib/data/demo-store";
import { sortStudioProjectsByUrgency } from "@/lib/domain/business-rules";
import { cn, formatDeadlineCountdown } from "@/lib/utils";
import { PlotPicModal } from "@/features/studio-workspace/components/PlotPicModal";
import { StudioProjectRow } from "@/features/studio-workspace/components/StudioProjectRow";
import type { ProjectRecord } from "@/lib/domain/types";

export default function StudioDashboardPage() {
  const { state } = useDemoState();
  const [filter, setFilter] = useState<"all" | "unassigned" | "active" | "revisi">("all");
  const [plotProject, setPlotProject] = useState<ProjectRecord | null>(null);

  const sorted = sortStudioProjectsByUrgency(state.projects);
  const visible = sorted.filter((p) => {
    if (filter === "unassigned") return !p.picDesignerName;
    if (filter === "active") return p.status === "berjalan";
    if (filter === "revisi") return p.status === "revisi";
    return true;
  });

  const urgentCount = sorted.filter(
    (p) => p.status !== "selesai" && formatDeadlineCountdown(p.deadlineAt).isUrgent,
  ).length;
  const unassignedCount = sorted.filter((p) => !p.picDesignerName).length;
  const openRevisions = state.revisions.filter((r) => r.status !== "selesai").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex rounded-[6px] border border-[#ffd5b0] bg-[#fff4eb] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff8528]">
            Akses Bersama Seluruh Tim Desain · Urutan: Urgensi Deadline Terdekat
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.015em] text-[#1c1c1e]">
            Daftar Proyek Studio (General View)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setPlotProject(sorted.find((p) => !p.picDesignerName) ?? sorted[0] ?? null)}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff8528] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#ea741c] cursor-pointer"
        >
          <span>Plotting PIC (Khusus CD)</span>
          <Users className="h-[15px] w-[15px]" strokeWidth={2} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Proyek Aktif Studio</p>
          <p className="text-[24px] font-bold text-[#1c1c1e] tabular-nums">{sorted.length}</p>
          <p className="text-[11.5px] text-[#57534e]">Tersinkron pasca-verifikasi DP</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Deadline Mendesak</p>
          <p className="text-[24px] font-bold text-[#dc2626] tabular-nums">{urgentCount}</p>
          <p className="text-[11.5px] text-[#57534e]">Kopi Senja jatuh tempo dekat</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Perlu Plotting PIC (CD)</p>
          <p className="text-[24px] font-bold text-[#ff8528] tabular-nums">{unassignedCount}</p>
          <p className="text-[11.5px] text-[#57534e]">Menunggu penugasan CD</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Revisi Klien Langsung</p>
          <p className="text-[24px] font-bold text-[#ff4632] tabular-nums">{openRevisions}</p>
          <p className="text-[11.5px] text-[#57534e]">Masuk langsung dari Portal Klien</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "all" as const, label: `Urut Deadline Terdekat (${sorted.length})` },
          { id: "unassigned" as const, label: `Perlu Plotting CD (${unassignedCount})` },
          { id: "active" as const, label: "Sedang Diproduksi" },
          { id: "revisi" as const, label: "Ada Revisi Klien" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors cursor-pointer",
              filter === tab.id
                ? "bg-[#1c1c1e] font-semibold text-white"
                : "border border-[#e4ddd6] bg-white font-medium text-[#57534e] hover:text-[#1c1c1e]",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3.5">
        {visible.map((project) => (
          <StudioProjectRow
            key={project.id}
            project={project}
            onPlotPic={setPlotProject}
          />
        ))}
      </div>

      <PlotPicModal project={plotProject} onClose={() => setPlotProject(null)} />
    </div>
  );
}
