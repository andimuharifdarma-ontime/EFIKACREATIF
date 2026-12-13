"use client";

import { useState } from "react";
import { useDemoState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";
import { DEMO_CLIENT_ID } from "@/features/client-portal/constants";
import { ProjectPaymentCard } from "@/features/client-portal/components/ProjectPaymentCard";
import { MasterFileLockedModal } from "@/features/client-portal/components/MasterFileLockedModal";
import { UploadPelunasanModal } from "@/features/client-portal/components/UploadPelunasanModal";

export default function ClientPaymentsPage() {
  const { state } = useDemoState();
  const [lockedProject, setLockedProject] = useState<ProjectRecord | null>(null);
  const [payProject, setPayProject] = useState<ProjectRecord | null>(null);

  const clientProjects = state.projects.filter((p) => p.clientId === DEMO_CLIENT_ID);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
          C-05 &amp; C-06 · Pembayaran Termin &amp; Serah Terima Master File
        </p>
        <h1 className="mt-1 text-2xl font-bold text-efika-ink">
          Pembayaran, Kuitansi PDF &amp; File Final
        </h1>
        <p className="mt-1 text-sm text-efika-secondary">
          Master File (.ZIP, Figma, Google Drive Final) terbuka otomatis begitu proyek 100% selesai dan pelunasan 50% diverifikasi Admin.
        </p>
      </div>

      <div className="space-y-4">
        {clientProjects.map((project) => {
          const projectPayments = state.payments.filter(
            (p) =>
              p.projectCode === project.code ||
              p.quotationCode === project.quotationCode,
          );
          return (
            <ProjectPaymentCard
              key={project.id}
              project={project}
              payments={projectPayments}
              onInspectLock={setLockedProject}
              onUploadPelunasan={setPayProject}
            />
          );
        })}
      </div>

      <MasterFileLockedModal
        open={Boolean(lockedProject)}
        onClose={() => setLockedProject(null)}
        project={lockedProject}
      />
      <UploadPelunasanModal
        open={Boolean(payProject)}
        onClose={() => setPayProject(null)}
        project={payProject}
      />
    </div>
  );
}
