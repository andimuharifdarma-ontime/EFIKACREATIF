"use client";

import { useState } from "react";
import { ExternalLink, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { UploadVersionModal } from "@/features/studio-workspace/components/UploadVersionModal";
import { useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function StudioFilesPage() {
  const { state } = useDemoState();
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
            Repositori Versi Figma &amp; Google Drive
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            File &amp; Versi Desain Proyek
          </h1>
        </div>
        <Button variant="orange" onClick={() => setUploadOpen(true)}>
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          Unggah Versi Draft Baru
        </Button>
      </div>

      <div className="space-y-3">
        {state.projectFiles.map((file) => (
          <Card key={file.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusBadge label={file.versionLabel} tone="orange" showDot={false} />
                <span className="text-xs text-efika-muted">
                  Diunggah {file.uploadedBy} · {formatDateWib(file.uploadedAt)}
                </span>
              </div>
              <h2 className="text-sm font-bold text-efika-ink">{file.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {file.fileUrl && (
                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-orange/40 bg-orange-50 px-3 text-xs font-semibold text-efika-orange hover:bg-orange-100"
                >
                  {file.isMaster ? "Master File" : file.fileName || "Lihat Preview"}
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}
              {file.previewFigmaUrl && (
                <a
                  href={file.previewFigmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
                >
                  Preview Figma
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}
              {file.previewDriveUrl && (
                <a
                  href={file.previewDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
                >
                  Preview Drive
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>

      <UploadVersionModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
