"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Copy, Link2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select, Textarea } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import type { QuotationRecord } from "@/lib/domain/types";
import { appEnv } from "@/lib/env";
import { buildDealLinkWaMessage, buildWhatsAppUrl, formatRupiah } from "@/lib/utils";

interface CreateDealModalProps {
  open: boolean;
  onClose: () => void;
  defaultClient?: {
    leadId?: string;
    clientName: string;
    brandName: string;
    clientEmail: string;
    clientWa: string;
    serviceTitle: string;
    scopeBrief: string;
  };
}

export function CreateDealModal({ open, onClose, defaultClient }: CreateDealModalProps) {
  const { state, update } = useDemoState();
  const [clientName, setClientName] = useState(defaultClient?.clientName ?? "Rina Kusuma");
  const [brandName, setBrandName] = useState(defaultClient?.brandName ?? "Sari Rempah Organik");
  const [clientEmail, setClientEmail] = useState(defaultClient?.clientEmail ?? "rina@sarirempah.id");
  const [clientWa, setClientWa] = useState(defaultClient?.clientWa ?? "+62 812-8877-1122");
  const [serviceTitle, setServiceTitle] = useState(
    defaultClient?.serviceTitle ?? "Visual Brand Identity",
  );
  const [totalAmount, setTotalAmount] = useState("5500000");
  const [ndaEnabled, setNdaEnabled] = useState(false);
  const [scopeBrief, setScopeBrief] = useState(
    defaultClient?.scopeBrief ??
      "Rebranding logo & 3 desain kemasan botol siap cetak sesuai hasil diskusi WhatsApp.",
  );
  const [createdQt, setCreatedQt] = useState<QuotationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(totalAmount.replace(/\D/g, "")) || 5500000;
    const code = `QT-2026-0${43 + state.quotations.length}`;
    const newQt: QuotationRecord = {
      id: `qt-${Date.now()}`,
      code,
      dealToken: code,
      leadId: defaultClient?.leadId,
      clientName,
      brandName,
      clientEmail,
      clientWa,
      serviceTitle,
      scopeBrief,
      deliverables: [
        "Brief Final Sesuai Hasil Diskusi",
        "Draft Preview View-Only Figma & Drive",
        "Maksimal 3x Putaran Revisi Terstruktur",
        "Master File .ZIP Terbuka Pasca-Lunas 100%",
      ],
      totalAmount: num,
      dpAmount: Math.round(num * 0.5),
      ndaEnabled,
      status: "sent",
      expiresAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
    };

    update((prev) => ({
      ...prev,
      quotations: [newQt, ...prev.quotations],
      leads: prev.leads.map((l) =>
        l.id === defaultClient?.leadId ? { ...l, status: "deal" } : l,
      ),
    }));
    setCreatedQt(newQt);
  }

  function handleResetAndClose() {
    setCreatedQt(null);
    onClose();
  }

  if (createdQt) {
    const dealUrl = `${appEnv.appUrl}/deal/${createdQt.dealToken}`;
    const waUrl = buildWhatsAppUrl(
      buildDealLinkWaMessage({
        clientName: createdQt.clientName,
        brandName: createdQt.brandName,
        serviceTitle: createdQt.serviceTitle,
        quotationCode: createdQt.code,
        dealUrl,
        dpAmount: createdQt.dpAmount,
      }),
    );

    return (
      <ModalBlur
        open={open}
        onClose={handleResetAndClose}
        badge={<StatusBadge label="Tautan Khusus 01B Siap Dikirim" tone="success" />}
        title={`Penawaran ${createdQt.code} Berhasil Dibuat!`}
        subtitle="Akun Portal Klien akan otomatis dibuat sistem saat bukti pembayaran DP 50% diverifikasi sah."
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
            <Link
              href="/admin/pembayaran"
              onClick={handleResetAndClose}
              className="inline-flex min-h-10 items-center rounded-xl border border-efika-border bg-white px-4 text-xs font-semibold text-efika-ink hover:bg-efika-linen-soft"
            >
              Kelola di A-05
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#166534]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
              Kirim Tautan via WhatsApp Klien
            </a>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-2">
            <p className="text-xs font-semibold text-efika-muted">
              Tautan Khusus Terpisah (`Page 01B`):
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-efika-border bg-white px-3 py-2">
              <span className="truncate text-xs font-semibold text-efika-blue">{dealUrl}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(dealUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-efika-blue-soft px-2.5 py-1 text-xs font-semibold text-efika-blue cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                {copied ? "Tersalin" : "Salin"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#bbf7d0] bg-status-success-soft p-4 flex items-start gap-2.5 text-xs text-efika-ink">
            <CheckCircle2 className="h-4 w-4 text-status-success shrink-0 mt-0.5" strokeWidth={1.75} />
            <p>
              <strong>{createdQt.brandName}</strong> · Total{" "}
              <strong className="tabular-nums">{formatRupiah(createdQt.totalAmount)}</strong> · DP
              50%: <strong className="tabular-nums">{formatRupiah(createdQt.dpAmount)}</strong>.
              Admin tidak perlu membuat password klien secara manual.
            </p>
          </div>
        </div>
      </ModalBlur>
    );
  }

  return (
    <ModalBlur
      open={open}
      onClose={handleResetAndClose}
      badge={<StatusBadge label="Input Deal Hasil Diskusi · Tanpa Buat Password Manual" tone="blue" />}
      title="Input Brief Deal & Generate Tautan Khusus"
      subtitle="Input hasil kesepakatan meeting/WA agar klien tidak perlu mengisi form ulang."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={handleResetAndClose}>
            Batal
          </Button>
          <Button type="submit" form="create-deal-form" variant="blue" size="sm">
            <Link2 className="h-4 w-4" strokeWidth={1.75} />
            Generate Quotation &amp; Tautan Khusus
          </Button>
        </>
      }
    >
      <form id="create-deal-form" onSubmit={handleCreate} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Nama Klien / PIC" htmlFor="cd-name" required>
            <Input id="cd-name" value={clientName} onChange={(e) => setClientName(e.target.value)} required />
          </FieldGroup>
          <FieldGroup label="Nama Brand" htmlFor="cd-brand" required>
            <Input id="cd-brand" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
          </FieldGroup>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Email Klien (Untuk Auto-Akun)" htmlFor="cd-email" required>
            <Input id="cd-email" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} required />
          </FieldGroup>
          <FieldGroup label="WhatsApp Klien" htmlFor="cd-wa" required>
            <Input id="cd-wa" value={clientWa} onChange={(e) => setClientWa(e.target.value)} required />
          </FieldGroup>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Kategori Layanan" htmlFor="cd-svc" required>
            <Select id="cd-svc" value={serviceTitle} onChange={(e) => setServiceTitle(e.target.value)}>
              <option value="Visual Brand Identity">Visual Brand Identity</option>
              <option value="Graphic Design & Kemasan">Graphic Design &amp; Kemasan</option>
              <option value="2D Animation & Motion">2D Animation &amp; Motion</option>
            </Select>
          </FieldGroup>
          <FieldGroup label="Nilai Kesepakatan (Rp)" htmlFor="cd-total" required>
            <Input id="cd-total" type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} required />
          </FieldGroup>
        </div>

        <FieldGroup label="Brief Final Hasil Diskusi" htmlFor="cd-brief" required>
          <Textarea id="cd-brief" value={scopeBrief} onChange={(e) => setScopeBrief(e.target.value)} required />
        </FieldGroup>

        <label className="flex items-center gap-2.5 text-xs font-medium text-efika-ink cursor-pointer">
          <input
            type="checkbox"
            checked={ndaEnabled}
            onChange={(e) => setNdaEnabled(e.target.checked)}
            className="h-4 w-4 accent-efika-blue"
          />
          Aktifkan default Opsi NDA (Karya bersifat privat &amp; terkunci dari portofolio publik)
        </label>
      </form>
    </ModalBlur>
  );
}
