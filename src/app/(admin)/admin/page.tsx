"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { useDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";
import { CreateDealModal } from "@/features/admin-ops/components/CreateDealModal";
import { VerifyPaymentModal } from "@/features/admin-ops/components/VerifyPaymentModal";
import type { PaymentRecord } from "@/lib/domain/types";

export default function AdminDashboardPage() {
  const { state } = useDemoState();
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [verifyPayment, setVerifyPayment] = useState<PaymentRecord | null>(null);

  const activeClients = state.profiles.filter((p) => p.role === "client" && p.isActive).length;
  const newLeads = state.leads.filter((l) => l.status === "baru" || l.status === "follow_up");
  const activeProjects = state.projects.filter((p) => p.status !== "selesai");
  const urgentProjects = activeProjects.filter(
    (p) => new Date(p.deadlineAt).getTime() - Date.now() <= 2 * 86400_000,
  ).length;
  const pendingPayments = state.payments.filter((p) => p.status === "pending");
  const totalValue = state.projects.reduce((sum, p) => sum + p.totalValue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.015em] text-[#1c1c1e]">
            Ringkasan Operasional Studio
          </h1>
          <p className="text-[13.5px] text-[#57534e]">
            Fokus inti Admin: Lead masuk, Database Klien, Proyek berjalan &amp; Verifikasi
            Pembayaran (tanpa clutter revisi desainer).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDealModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#0056f3] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#0044c2] cursor-pointer"
        >
          <span>+ Input Proyek / Akun Klien</span>
          <Plus className="h-[15px] w-[15px]" strokeWidth={2} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Klien Aktif</p>
          <p className="text-[24px] font-bold text-[#1c1c1e] tabular-nums">{activeClients}</p>
          <p className="text-[11.5px] text-[#57534e]">Akun Terima Jadi aktif</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Lead Baru</p>
          <p className="text-[24px] font-bold text-[#0056f3] tabular-nums">{newLeads.length}</p>
          <p className="text-[11.5px] text-[#57534e]">Dari WA &amp; Form Web</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Proyek Berjalan</p>
          <p className="text-[24px] font-bold text-[#ff4632] tabular-nums">{activeProjects.length}</p>
          <p className="text-[11.5px] text-[#57534e]">
            {urgentProjects > 0
              ? `${urgentProjects} mendekati deadline H-2`
              : "Belum ada tenggat mendesak"}
          </p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Verifikasi Transfer</p>
          <p className="text-[24px] font-bold text-[#b45309] tabular-nums">{pendingPayments.length}</p>
          <p className="text-[11.5px] text-[#57534e]">Perlu konfirmasi DP / Lunas</p>
        </div>
        <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-4 space-y-1 col-span-2 sm:col-span-1">
          <p className="text-[12px] font-medium text-[#8a847d]">Potensi Penawaran</p>
          <p className="text-[22px] font-bold text-[#15803d] tabular-nums">
            {formatRupiah(totalValue)}
          </p>
          <p className="text-[11.5px] text-[#57534e]">Total nilai proyek aktif</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 rounded-[16px] border border-[#e4ddd6] bg-white p-[22px] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-[#1c1c1e]">
              Antrean Prioritas Admin Hari Ini
            </h2>
            <span className="rounded-[6px] bg-[#eef4ff] px-2.5 py-1 text-[11.5px] font-semibold text-[#0056f3]">
              {pendingPayments.length + newLeads.length} Perlu Tindakan
            </span>
          </div>

          <div className="space-y-3">
            {pendingPayments.length === 0 && newLeads.length === 0 && (
              <p className="rounded-[12px] border border-dashed border-[#e4ddd6] bg-[#faf8f5] p-5 text-center text-[13px] text-[#8a847d]">
                Belum ada antrean pembayaran atau lead baru hari ini.
              </p>
            )}
            {pendingPayments.slice(0, 2).map((pay) => (
              <div
                key={pay.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#e4ddd6] bg-[#faf8f5] p-3.5"
              >
                <div className="space-y-1">
                  <span className="inline-flex rounded-[6px] bg-[#fef7ec] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#b45309]">
                    {pay.termType === "dp" ? "Verifikasi DP 50%" : "Pelunasan 50%"}
                  </span>
                  <p className="text-[14px] font-bold text-[#1c1c1e]">
                    {pay.brandName} — {formatRupiah(pay.amount)}
                  </p>
                  <p className="text-[12px] text-[#57534e]">
                    {pay.termType === "dp"
                      ? "Masuk dari Tautan Khusus 01B · Verifikasi sah → Auto-Create Akun Klien"
                      : "Proyek 100% selesai · Verifikasi membuka akses Master .ZIP"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVerifyPayment(pay)}
                  className="rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2 text-[13px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6] cursor-pointer"
                >
                  Verifikasi
                </button>
              </div>
            ))}

            {newLeads.slice(0, 2).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#e4ddd6] bg-[#faf8f5] p-3.5"
              >
                <div className="space-y-1">
                  <span className="inline-flex rounded-[6px] bg-[#eef4ff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0056f3]">
                    Lead Masuk ({lead.source === "whatsapp" ? "WA" : "Form Web"})
                  </span>
                  <p className="text-[14px] font-bold text-[#1c1c1e]">
                    {lead.brandName} — {lead.serviceCategory}
                  </p>
                  <p className="text-[12px] text-[#57534e]">
                    PIC: {lead.picName} · Estimasi {lead.budgetRange}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDealModalOpen(true)}
                  className="rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2 text-[13px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6] cursor-pointer"
                >
                  Generate Link 01B
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[16px] border border-[#e4ddd6] bg-white p-[22px] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#1c1c1e]">Ringkasan Cepat Modul</h2>
            <Link
              href="/admin/pembayaran"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0056f3] hover:underline"
            >
              Buka Pembayaran
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {state.projects.length === 0 && (
              <p className="rounded-[12px] border border-dashed border-[#e4ddd6] bg-[#faf8f5] p-5 text-center text-[13px] text-[#8a847d]">
                Belum ada proyek berjalan. Klik tombol di kanan atas untuk membuat penawaran baru.
              </p>
            )}
            {state.projects.slice(0, 4).map((prj) => (
              <Link
                key={prj.id}
                href="/admin/proyek"
                className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] p-3 hover:border-[#0056f3] transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-[#1c1c1e]">
                    {prj.code} · {prj.brandName}
                  </p>
                  <p className="truncate text-[12px] text-[#57534e]">
                    PIC: {prj.picDesignerName ?? "Belum di-plot CD"} · {prj.progressPct}%
                  </p>
                </div>
                <span className="shrink-0 text-[12.5px] font-bold text-[#1c1c1e] tabular-nums">
                  {formatRupiah(prj.totalValue)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <CreateDealModal open={dealModalOpen} onClose={() => setDealModalOpen(false)} />
      <VerifyPaymentModal
        payment={verifyPayment}
        onClose={() => setVerifyPayment(null)}
      />
    </div>
  );
}
