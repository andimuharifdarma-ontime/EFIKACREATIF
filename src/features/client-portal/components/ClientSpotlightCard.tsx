"use client";

import Link from "next/link";
import { ArrowRight, Edit3, Lock, Wallet } from "lucide-react";
import type { ProjectRecord } from "@/lib/domain/types";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";

interface ClientSpotlightCardProps {
  project: ProjectRecord;
  onInspectLock: (project: ProjectRecord) => void;
}

export function ClientSpotlightCard({
  project,
  onInspectLock,
}: ClientSpotlightCardProps) {
  const unlocked = canDownloadMasterFile(project).allowed;

  return (
    <div className="rounded-[16px] border border-[#e4ddd6] bg-white p-[22px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex rounded-[6px] bg-[#fef7ec] px-2.5 py-1 text-[11.5px] font-semibold text-[#b45309]">
            {project.code} · Menunggu Review Anda (Tahap 4 / 5)
          </span>
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1c1c1e]">
            {project.brandName} — {project.serviceCategory}
          </h2>
        </div>

        <Link
          href={`/client/proyek/${project.id}`}
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
        >
          <span>Buka Detail Proyek</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>
      </div>

      <div className="h-[220px] sm:h-[280px] w-full overflow-hidden rounded-[14px] bg-[#f4ece6]">
        <img
          src="/images/figma/hero-showreel-kopi-senja.png"
          alt={project.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13.5px]">
          <span className="font-semibold text-[#1c1c1e]">
            Progres Pengerjaan Real-Time (Draft v2 Diunggah Desainer)
          </span>
          <span className="font-bold text-[#ff4632] tabular-nums">
            {project.progressPct}%
          </span>
        </div>
        <div className="h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-[#f4ece6]">
          <div
            className="h-full rounded-full bg-[#ff4632] transition-all"
            style={{ width: `${project.progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Link
          href="/client/revisi"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff4632] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
        >
          <span>Tinjau Draft v2 &amp; Ajukan Revisi</span>
          <Edit3 className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>

        <Link
          href="/client/pembayaran"
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
        >
          <span>Lihat Status Pembayaran</span>
          <Wallet className="h-[15px] w-[15px]" strokeWidth={1.85} />
        </Link>

        {!unlocked && (
          <button
            type="button"
            onClick={() => onInspectLock(project)}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#ffd4ce] bg-[#fff1ee] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#ff4632] hover:bg-[#ffe3de] cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" strokeWidth={2} />
            Master .ZIP Terkunci
          </button>
        )}
      </div>
    </div>
  );
}
