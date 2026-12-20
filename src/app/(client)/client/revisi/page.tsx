"use client";

import { useState } from "react";
import {
  CheckCircle2,
  MessageSquarePlus,
  Send,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateTimeWib } from "@/lib/utils";
import type { ProjectRecord } from "@/lib/domain/types";
import { RequestRevisionModal } from "@/features/client-portal/components/RequestRevisionModal";
import { MasterFileLockedModal } from "@/features/client-portal/components/MasterFileLockedModal";
import { RevisionPreviewCard } from "@/features/client-portal/components/RevisionPreviewCard";

export default function ClientRevisionsPage() {
  const { state } = useDemoState();
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [lockedProject, setLockedProject] = useState<ProjectRecord | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const clientProjects = state.projects;
  const clientProjectIds = new Set(clientProjects.map((p) => p.id));
  const files = state.projectFiles.filter((f) => clientProjectIds.has(f.projectId));
  const revisions = state.revisions.filter((r) => clientProjectIds.has(r.projectId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
            File Preview &amp; Revisi Langsung
          </p>
          <h1 className="mt-1 text-2xl font-bold text-efika-ink">
            Tinjau Desain &amp; Ajukan Revisi
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Seluruh catatan revisi mengalir langsung ke Tim Desain Studio tanpa perantara Admin.
          </p>
        </div>

        <Button variant="coral" onClick={() => setRevisionOpen(true)}>
          <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} />
          Ajukan Revisi
        </Button>
      </div>

      {submittedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2} />
          <span>{submittedNotice}</span>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-bold text-efika-ink">
          Mode Tinjau Detail — Preview Desain (Gambar / PDF, Figma &amp; Google Drive)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {files.map((file) => {
            const project = clientProjects.find((p) => p.id === file.projectId) ?? null;
            const unlocked = project ? canDownloadMasterFile(project).allowed : false;
            return (
              <RevisionPreviewCard
                key={file.id}
                file={file}
                project={project}
                unlocked={unlocked}
                onShowLocked={(prj) => setLockedProject(prj)}
              />
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-efika-ink">
          Riwayat Revisi Langsung ke Tim Desain ({revisions.length})
        </h2>
        <div className="space-y-3">
          {revisions.map((rev) => (
            <Card key={rev.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-efika-coral">
                    {rev.projectCode} · {rev.versionLabel}
                  </span>
                  <StatusBadge {...getStatusBadgeProps(rev.status)} />
                </div>
                <span className="text-xs text-efika-muted">
                  {formatDateTimeWib(rev.createdAt)}
                </span>
              </div>

              <p className="text-sm text-efika-ink leading-relaxed">{rev.notes}</p>

              {rev.designerReply ? (
                <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3.5 text-xs text-efika-ink flex items-start gap-2">
                  <Send className="h-3.5 w-3.5 shrink-0 text-efika-orange mt-0.5" strokeWidth={1.75} />
                  <div>
                    <p className="font-bold text-efika-orange">Balasan Tim Desain (Studio)</p>
                    <p className="mt-0.5 text-efika-secondary">{rev.designerReply}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-efika-muted">
                  Menunggu tanggapan PIC Desainer di Portal Studio.
                </p>
              )}
            </Card>
          ))}
        </div>
      </section>

      <RequestRevisionModal
        open={revisionOpen}
        onClose={() => setRevisionOpen(false)}
        projects={clientProjects}
        onSubmitted={(code, ver) =>
          setSubmittedNotice(
            `Catatan revisi untuk ${code} (${ver}) berhasil dikirim ke Tim Desain Studio.`,
          )
        }
      />
      <MasterFileLockedModal
        open={Boolean(lockedProject)}
        onClose={() => setLockedProject(null)}
        project={lockedProject}
      />
    </div>
  );
}
