"use client";

import Link from "next/link";
import { ArrowRight, Eye, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ProjectRecord } from "@/lib/domain/types";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateId, formatRupiah } from "@/lib/utils";

interface ClientSpotlightCardProps {
  project: ProjectRecord;
  onInspectLock: (project: ProjectRecord) => void;
}

export function ClientSpotlightCard({
  project,
  onInspectLock,
}: ClientSpotlightCardProps) {
  const statusBadge = getStatusBadgeProps(project.status);
  const unlocked = canDownloadMasterFile(project).allowed;

  return (
    <div className="rounded-3xl bg-efika-raisin p-6 text-white shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-efika-coral/20 border border-efika-coral/40 px-2.5 py-0.5 text-[11px] font-bold text-[#ffb4aa]">
              PROYEK SPOTLIGHT · {project.code}
            </span>
            <StatusBadge label={statusBadge.label} tone={statusBadge.tone} />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">{project.title}</h2>
          <p className="text-sm text-white/70">
            PIC Desainer:{" "}
            <strong className="text-white">
              {project.picDesignerName ?? "Menunggu Plotting"}
            </strong>{" "}
            · Target Selesai {formatDateId(project.deadlineAt)}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-white/60">Nilai Kontrak</p>
          <p className="text-lg font-bold tabular-nums">
            {formatRupiah(project.totalValue)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/75">Progres Pengerjaan</span>
          <span className="font-bold tabular-nums">{project.progressPct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-efika-coral transition-all"
            style={{ width: `${project.progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-2.5">
          <Link href={`/client/proyek/${project.id}`}>
            <Button variant="coral" size="sm">
              Detail Milestone
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </Link>
          <Link href="/client/revisi">
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <Eye className="h-4 w-4" strokeWidth={1.75} />
              Mode Preview (View-Only)
            </Button>
          </Link>
        </div>

        {!unlocked && (
          <button
            type="button"
            onClick={() => onInspectLock(project)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
            Master .ZIP Terkunci (Klik Info)
          </button>
        )}
      </div>
    </div>
  );
}
