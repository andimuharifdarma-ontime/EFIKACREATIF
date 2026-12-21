"use client";

import { useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CreateDealModal } from "@/features/admin-ops/components/CreateDealModal";
import { useDemoState } from "@/lib/data/demo-store";
import type { LeadRecord } from "@/lib/domain/types";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function AdminLeadsPage() {
  const { state } = useDemoState();
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            Permintaan Layanan &amp; Pipeline Lead
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Daftar Calon Klien &amp; Input Brief Deal
          </h1>
        </div>
        <Button
          variant="blue"
          onClick={() => {
            setSelectedLead(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Input Deal Manual (Jalur WA)
        </Button>
      </div>

      <div className="space-y-3">
        {state.leads.map((lead) => {
          const waUrl = buildWhatsAppUrl(
            `Halo Kak ${lead.picName} (${lead.brandName}), kami dari Admin Efika Creative ingin menindaklanjuti brief ${lead.serviceCategory} (${lead.code}). Kapan waktu nyaman untuk diskusi singkat?`,
            lead.phoneWa,
          );
          return (
            <Card key={lead.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tabular-nums text-efika-blue">{lead.code}</span>
                  <StatusBadge
                    label={lead.status === "deal" ? "Deal" : lead.status === "follow_up" ? "Follow-up" : "Baru"}
                    tone={lead.status === "deal" ? "success" : lead.status === "follow_up" ? "blue" : "coral"}
                  />
                  <span className="text-xs text-efika-muted">
                    Sumber: {lead.source === "web_form" ? "Form Mandiri P-05" : lead.source === "ai_escalation" ? "Eskalasi Efika AI" : "WhatsApp Langsung"}
                  </span>
                </div>
                <h2 className="text-base font-bold text-efika-ink">
                  {lead.brandName} — {lead.picName}
                </h2>
                <p className="text-sm text-efika-secondary">{lead.briefSummary}</p>
                <p className="text-xs text-efika-muted">
                  {lead.serviceCategory} · Estimasi: {lead.budgetRange} · Durasi: {lead.targetDuration}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-efika-border bg-white px-3.5 text-xs font-semibold text-efika-ink hover:bg-efika-linen-soft"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={1.75} />
                  Follow-up WA
                </a>
                <Button
                  variant="blue"
                  size="sm"
                  onClick={() => {
                    setSelectedLead(lead);
                    setModalOpen(true);
                  }}
                >
                  Konversi Deal &amp; Buat Tautan Penawaran
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <CreateDealModal
        key={selectedLead?.id ?? "manual"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultClient={
          selectedLead
            ? {
                leadId: selectedLead.id,
                clientName: selectedLead.picName,
                brandName: selectedLead.brandName,
                clientEmail: selectedLead.email,
                clientWa: selectedLead.phoneWa,
                serviceTitle: selectedLead.serviceCategory,
                scopeBrief: selectedLead.briefSummary,
                targetDeadline: selectedLead.targetDeadline,
              }
            : undefined
        }
      />
    </div>
  );
}
