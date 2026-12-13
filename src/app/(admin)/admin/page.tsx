"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CreateDealModal } from "@/features/admin-ops/components/CreateDealModal";
import { useDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { state } = useDemoState();
  const [dealModalOpen, setDealModalOpen] = useState(false);

  const verifiedRevenue = state.payments
    .filter((p) => p.status === "verified")
    .reduce((acc, p) => acc + p.amount, 0);
  const pendingPayments = state.payments.filter((p) => p.status === "pending");
  const activeProjects = state.projects.filter((p) => p.status !== "selesai").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            A-01 · Executive Operations Dashboard
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-efika-ink">
            Ringkasan Operasional Efika Creative
          </h1>
        </div>
        <Button variant="blue" onClick={() => setDealModalOpen(true)}>
          <Plus className="h-4 w-4" strokeWidth={2} />
          Input Deal &amp; Tautan Khusus
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Revenue Terverifikasi"
          value={formatRupiah(verifiedRevenue)}
          hint="DP & Pelunasan Sah"
          accent="blue"
        />
        <KpiCard
          label="Proyek Aktif Studio"
          value={activeProjects}
          hint="Tersinkron ke Tim Desain"
          accent="default"
        />
        <KpiCard
          label="Menunggu Verifikasi Bayar"
          value={pendingPayments.length}
          hint="DP 01B & Pelunasan Klien"
          accent="coral"
        />
        <KpiCard
          label="Lead Masuk Aktif"
          value={state.leads.filter((l) => l.status !== "batal").length}
          hint="Web Form · WA · AI"
          accent="success"
        />
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-efika-ink">
              Pipeline Konversi Studio (End-to-End)
            </h2>
            <p className="text-xs text-efika-secondary">
              Lead Masuk → Quotation 01B → DP 50% Sah (Auto-Akun) → Selesai &amp; Lunas 100%
            </p>
          </div>
          <StatusBadge label="Sinkron Real-Time" tone="blue" />
        </div>
        <div className="grid grid-cols-4 gap-2 h-3 rounded-full overflow-hidden bg-efika-canvas">
          <div className="bg-efika-muted/50 rounded-l-full" />
          <div className="bg-efika-blue" />
          <div className="bg-efika-orange" />
          <div className="bg-status-success rounded-r-full" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <p className="text-efika-muted">Lead</p>
            <p className="font-bold tabular-nums">{state.leads.length} calon klien</p>
          </div>
          <div>
            <p className="text-efika-muted">Tautan Khusus 01B</p>
            <p className="font-bold tabular-nums">{state.quotations.length} quotation</p>
          </div>
          <div>
            <p className="text-efika-muted">Produksi Aktif</p>
            <p className="font-bold tabular-nums">{activeProjects} proyek</p>
          </div>
          <div>
            <p className="text-efika-muted">Lunas 100%</p>
            <p className="font-bold tabular-nums text-status-success">
              {state.projects.filter((p) => p.paymentStatus === "paid_full").length} proyek
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-efika-ink">Antrean Verifikasi Pembayaran</h2>
            <Link href="/admin/pembayaran" className="text-xs font-semibold text-efika-blue hover:underline inline-flex items-center gap-1">
              Buka A-05 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {pendingPayments.map((pay) => (
              <div
                key={pay.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-efika-border bg-efika-canvas p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-efika-ink">
                    {pay.code} · {pay.brandName}
                  </p>
                  <p className="text-xs text-efika-secondary">
                    {pay.termType === "dp" ? "DP 50% (Tautan Khusus 01B)" : "Pelunasan 50% (Portal Klien)"} ·{" "}
                    <strong className="tabular-nums">{formatRupiah(pay.amount)}</strong>
                  </p>
                </div>
                <StatusBadge label="Menunggu Verifikasi" tone="warning" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-efika-ink">Lead Terbaru Membutuhkan Tindak Lanjut</h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-efika-blue hover:underline inline-flex items-center gap-1">
              Buka A-02 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {state.leads.slice(0, 3).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-efika-border bg-efika-canvas p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-efika-ink">
                    {lead.code} · {lead.brandName}
                  </p>
                  <p className="text-xs text-efika-secondary">
                    {lead.picName} · {lead.serviceCategory}
                  </p>
                </div>
                <StatusBadge
                  label={lead.status === "deal" ? "Deal" : lead.status === "follow_up" ? "Follow-up" : "Baru"}
                  tone={lead.status === "deal" ? "success" : lead.status === "follow_up" ? "blue" : "coral"}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <CreateDealModal open={dealModalOpen} onClose={() => setDealModalOpen(false)} />
    </div>
  );
}
