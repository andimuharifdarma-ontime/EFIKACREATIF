"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectRecord } from "@/lib/domain/types";
import { cn, formatDateId, formatDeadlineCountdown, getInitials } from "@/lib/utils";

const THUMB_MAP: Record<string, string> = {
  "prj-ks-02": "/images/figma/hero-showreel-kopi-senja.png",
  "prj-bs-01": "/images/figma/pf-bloom-skincare.png",
  "prj-dr-03": "/images/figma/pf-dapoer-rasa.png",
  "prj-sc-00": "/images/figma/pf-nutrify-2d.png",
};

interface StudioProjectRowProps {
  project: ProjectRecord;
  onPlotPic: (project: ProjectRecord) => void;
}

export function StudioProjectRow({ project, onPlotPic }: StudioProjectRowProps) {
  const countdown = formatDeadlineCountdown(project.deadlineAt);
  const isUrgent = project.status !== "selesai" && countdown.isUrgent;
  const thumb = THUMB_MAP[project.id] ?? "/images/figma/svc-brand-identity.png";
  const doneSteps = project.milestones.filter((m) => m.isCompleted).length;

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 rounded-[16px] bg-white p-4 lg:grid-cols-12 lg:items-center",
        isUrgent ? "border-[1.5px] border-[#ff4632]" : "border border-[#e4ddd6]",
      )}
    >
      <div className="lg:col-span-5 flex items-center gap-4 min-w-0">
        <img
          src={thumb}
          alt={project.brandName}
          className="h-[84px] w-[116px] shrink-0 rounded-[12px] object-cover bg-[#f4ece6]"
        />
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11.5px] font-bold text-[#ff8528]">
            {project.code} · {project.serviceCategory}
          </p>
          <h2 className="truncate text-[16px] font-bold text-[#1c1c1e]">{project.brandName}</h2>
          <p className="truncate text-[12.5px] text-[#8a847d]">
            Klien: {project.clientName} · {doneSteps}/{project.milestones.length} Tahap selesai
          </p>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-2">
        <div className="flex items-center gap-1.5">
          {project.picDesignerName ? (
            <>
              <span className="inline-flex rounded-full bg-[#1c1c1e] px-2 py-1 text-[10.5px] font-bold text-white leading-none">
                {getInitials(project.picDesignerName)}
              </span>
              <span className="truncate text-[12.5px] font-medium text-[#1c1c1e]">
                {project.picDesignerName}
              </span>
            </>
          ) : (
            <span className="rounded-[6px] bg-[#fff4eb] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff8528]">
              Belum di-plot CD
            </span>
          )}
        </div>
        <span className="inline-flex rounded-[6px] bg-[#fef7ec] px-2.5 py-1 text-[11.5px] font-semibold text-[#b45309]">
          {project.status === "revisi"
            ? "Review & Revisi Klien"
            : project.status === "selesai"
              ? "Selesai 100%"
              : "Sedang Diproduksi"}
        </span>
      </div>

      <div className="lg:col-span-2 space-y-1.5">
        <div className="flex items-center justify-between text-[12px] font-bold">
          <span className={isUrgent ? "text-[#dc2626]" : "text-[#57534e]"}>
            {project.status === "selesai" ? "Selesai" : countdown.label}
          </span>
          <span className="text-[#1c1c1e] tabular-nums">{project.progressPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#f4ece6]">
          <div
            className={cn("h-full rounded-full", isUrgent ? "bg-[#ff4632]" : "bg-[#ff8528]")}
            style={{ width: `${project.progressPct}%` }}
          />
        </div>
        <p className="text-[11.5px] text-[#8a847d]">Target: {formatDateId(project.deadlineAt)}</p>
      </div>

      <div className="lg:col-span-2 flex flex-wrap lg:justify-end gap-2">
        {!project.picDesignerName && (
          <button
            type="button"
            onClick={() => onPlotPic(project)}
            className="rounded-[10px] bg-[#ff8528] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#ea741c] cursor-pointer"
          >
            Plot PIC
          </button>
        )}
        <Link
          href={`/studio/proyek/${project.id}`}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e4ddd6] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
        >
          <span>Buka</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}
