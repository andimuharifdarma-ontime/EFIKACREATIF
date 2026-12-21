"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  Palette,
  Wallet,
} from "lucide-react";
import type { ProjectFileVersion, ProjectRecord } from "@/lib/domain/types";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";

interface ClientSpotlightCardProps {
  project: ProjectRecord;
  projectFiles?: ProjectFileVersion[];
  onInspectLock: (project: ProjectRecord) => void;
}

function isImageFile(file?: ProjectFileVersion): boolean {
  if (!file?.fileUrl) return false;
  return /\.(png|jpe?g|webp|gif)$/i.test((file.fileName || "").trim());
}

export function ClientSpotlightCard({
  project,
  projectFiles = [],
  onInspectLock,
}: ClientSpotlightCardProps) {
  const unlocked = canDownloadMasterFile(project).allowed;
  const statusInfo = getStatusBadgeProps(project.status);
  const completedSteps = project.milestones.filter((m) => m.isCompleted).length;
  const totalSteps = project.milestones.length || 5;

  const nonMasterFiles = projectFiles.filter((f) => !f.isMaster);
  const latestImageFile = nonMasterFiles.find(isImageFile) ?? null;
  const latestDraft = nonMasterFiles[0] ?? projectFiles[0] ?? null;

  const progressPct = Math.min(100, Math.max(0, project.progressPct));

  return (
    <div className="rounded-[16px] border border-[#e4ddd6] bg-white p-[22px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex rounded-[6px] bg-[#fef7ec] px-2.5 py-1 text-[11.5px] font-semibold text-[#b45309]">
            {project.code} · {statusInfo.label} (Tahap {completedSteps} / {totalSteps})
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

      {latestImageFile && latestImageFile.fileUrl ? (
        <a
          href={latestImageFile.fileUrl}
          target="_blank"
          rel="noreferrer"
          title="Klik untuk membuka pratinjau penuh"
          className="group relative block h-[220px] sm:h-[280px] w-full overflow-hidden rounded-[14px] border border-[#e4ddd6] bg-[#faf8f5]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={latestImageFile.fileUrl}
            alt={latestImageFile.fileName || latestImageFile.title}
            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#1c1c1e]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <Eye className="h-3 w-3 text-[#ff4632]" />
            Preview Terbaru · {latestImageFile.versionLabel}
          </span>
        </a>
      ) : latestDraft ? (
        <div className="rounded-[14px] border border-[#e4ddd6] bg-[#faf8f5] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#ff4632]">
              <FileText className="h-4 w-4" />
              <span>Versi Terbaru: {latestDraft.versionLabel}</span>
            </div>
            <span className="text-xs text-[#8a847d]">
              Diunggah oleh {latestDraft.uploadedBy}
            </span>
          </div>
          <p className="text-sm font-semibold text-[#1c1c1e]">{latestDraft.title}</p>
          <div className="flex flex-wrap gap-2">
            {!latestDraft.isMaster && latestDraft.fileUrl && (
              <a
                href={latestDraft.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1c1c1e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#333]"
              >
                <FileText className="h-3.5 w-3.5" />
                Buka File Preview
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {latestDraft.previewFigmaUrl && (
              <a
                href={latestDraft.previewFigmaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e4ddd6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1c1c1e] hover:border-[#ff4632]"
              >
                Preview Figma
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {latestDraft.previewDriveUrl && (
              <a
                href={latestDraft.previewDriveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e4ddd6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1c1c1e] hover:border-[#ff4632]"
              >
                Preview Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-[14px] border border-[#e4ddd6] bg-[#faf8f5] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1c1c1e]">
            <Palette className="h-4 w-4 text-[#ff4632]" />
            <span>
              PIC Desainer: {project.picDesignerName || "Menunggu Plotting Creative Director"}
            </span>
          </div>
          <p className="text-xs text-[#57534e]">
            Tim desain sedang menyiapkan pratinjau visual pertama. Begitu draft diunggah, gambar
            hasil desain proyek Anda akan tampil otomatis di sini.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 pt-1">
            {project.milestones.map((step) => (
              <div
                key={step.stepOrder}
                className={`rounded-xl border px-2.5 py-2 text-[11px] ${
                  step.isCompleted
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-[#e4ddd6] bg-white text-[#57534e]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">T{step.stepOrder}</span>
                  {step.isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-[#a8a29e]" />
                  )}
                </div>
                <p className="mt-1 line-clamp-1 font-medium">{step.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-[13.5px]">
          <span className="font-semibold text-[#1c1c1e] truncate">
            {latestDraft
              ? `Progres Pengerjaan Real-Time (${latestDraft.versionLabel} Diunggah Desainer)`
              : "Progres Pengerjaan Real-Time"}
          </span>
          <span className="font-bold text-[#ff4632] tabular-nums shrink-0">
            {progressPct}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f4ece6]">
          <div
            className="h-full rounded-full bg-[#ff4632] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Link
          href="/client/revisi"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff4632] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
        >
          <span>
            {latestDraft
              ? `Tinjau ${latestDraft.versionLabel} & Ajukan Revisi`
              : "Tinjau Proyek & Ajukan Revisi"}
          </span>
          <Edit3 className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>

        <Link
          href="/client/pembayaran"
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
        >
          <span>Lihat Status Pembayaran</span>
          <Wallet className="h-[15px] w-[15px]" strokeWidth={1.85} />
        </Link>

        {unlocked ? (
          <a
            href={`/api/projects/${project.id}/download-master?download=1`}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#15803d] px-3.5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#166534]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2} />
            Unduh Master .ZIP
          </a>
        ) : (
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
