"use client";

import { Download, ExternalLink, Eye, FileText, Lock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateTimeWib } from "@/lib/utils";
import type { ProjectFileVersion, ProjectRecord } from "@/lib/domain/types";

interface RevisionPreviewCardProps {
  file: ProjectFileVersion;
  project: ProjectRecord | null;
  unlocked: boolean;
  onShowLocked: (project: ProjectRecord) => void;
}

function isImageFileName(name?: string): boolean {
  if (!name) return false;
  return /\.(png|jpe?g|webp|gif)$/i.test(name.trim());
}

export function RevisionPreviewCard({
  file,
  project,
  unlocked,
  onShowLocked,
}: RevisionPreviewCardProps) {
  const hasUploadedPreview = Boolean(!file.isMaster && file.fileUrl);
  const showImagePreview = hasUploadedPreview && isImageFileName(file.fileName);
  const hasFigma = Boolean(file.previewFigmaUrl?.trim());
  const hasDrive = Boolean(file.previewDriveUrl?.trim());

  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex rounded-full bg-efika-coral-soft px-2.5 py-0.5 text-[11px] font-bold text-efika-coral">
              {file.versionLabel} · {project?.code}
            </span>
            {file.isMaster && (
              <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
                Master Final
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-sm font-bold text-efika-ink">{file.title}</h3>
          <p className="mt-0.5 text-xs text-efika-muted">
            Diunggah oleh {file.uploadedBy} · {formatDateTimeWib(file.uploadedAt)}
          </p>
        </div>
      </div>

      {showImagePreview && file.fileUrl && (
        <a
          href={file.fileUrl}
          target="_blank"
          rel="noreferrer"
          className="group block overflow-hidden rounded-xl border border-efika-border bg-efika-canvas"
          title="Klik untuk membuka preview ukuran penuh"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={file.fileUrl}
            alt={file.fileName || file.title}
            className="max-h-60 w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
          />
        </a>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        {hasUploadedPreview && file.fileUrl && (
          <a href={file.fileUrl} target="_blank" rel="noreferrer">
            <Button variant="coral" size="sm">
              {showImagePreview ? (
                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span className="max-w-[190px] truncate">
                {file.fileName ? `Lihat Preview (${file.fileName})` : "Lihat File Preview"}
              </span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </a>
        )}

        {hasFigma && (
          <a href={file.previewFigmaUrl} target="_blank" rel="noreferrer">
            <Button variant="dark" size="sm">
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              Preview Figma
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </a>
        )}

        {hasDrive && (
          <a href={file.previewDriveUrl} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              Preview Drive
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </a>
        )}

        {file.isMaster && project && unlocked && (
          <a href={`/api/projects/${project.id}/download-master?download=1`}>
            <Button variant="coral" size="sm">
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              Unduh Master .ZIP
            </Button>
          </a>
        )}

        {file.isMaster && project && !unlocked && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onShowLocked(project)}
            className="text-efika-coral"
          >
            <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
            Master .ZIP Terkunci (Tunggu Lunas)
          </Button>
        )}
      </div>
    </Card>
  );
}
