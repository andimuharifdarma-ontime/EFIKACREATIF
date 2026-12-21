"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Copy, Link2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select, Textarea } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { QuotationRecord } from "@/lib/domain/types";
import { appEnv } from "@/lib/env";
import {
  buildDealLinkWaMessage,
  buildWhatsAppUrl,
  formatRupiah,
  formatRupiahInput,
} from "@/lib/utils";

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
    targetDeadline?: string;
  };
}

export function CreateDealModal({ open, onClose, defaultClient }: CreateDealModalProps) {
  const [clientName, setClientName] = useState(defaultClient?.clientName ?? "");
  const [brandName, setBrandName] = useState(defaultClient?.brandName ?? "");
  const [clientEmail, setClientEmail] = useState(defaultClient?.clientEmail ?? "");
  const [clientWa, setClientWa] = useState(defaultClient?.clientWa ?? "");
  const [serviceTitle, setServiceTitle] = useState(
    defaultClient?.serviceTitle ?? "Visual Brand Identity",
  );
  const [totalAmount, setTotalAmount] = useState("");
  const [targetDeadline, setTargetDeadline] = useState(
    defaultClient?.targetDeadline ? defaultClient.targetDeadline.slice(0, 10) : "",
  );
  const [scopeBrief, setScopeBrief] = useState(defaultClient?.scopeBrief ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdQt, setCreatedQt] = useState<QuotationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(totalAmount.replace(/\D/g, ""));
    if (!num || num <= 0) {
      setError("Masukkan nominal kesepakatan yang valid.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: defaultClient?.leadId,
          clientName,
          brandName,
          clientEmail,
          clientWa,
          serviceTitle,
          scopeBrief,
          totalAmount: num,
          ...(targetDeadline ? { targetDeadline } : {}),
          deliverables: [
            "Brief Final Sesuai Hasil Diskusi",
            "Draft Preview View-Only Figma & Drive",
            "Putaran Revisi Terstruktur via Portal Klien",
            "Master File .ZIP Terbuka Pasca-Lunas 100%",
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat tautan penawaran.");
        setSubmitting(false);
        return;
      }

      setCreatedQt(data.quotation as QuotationRecord);
      await refreshWorkspaceState();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetAndClose() {
    setCreatedQt(null);
    setError("");
    onClose();
  }

  if (createdQt) {
    const origin = typeof window !== "undefined" ? window.location.origin : appEnv.appUrl;
    const dealUrl = `${origin}/deal/${createdQt.dealToken}`;
    const waUrl = buildWhatsAppUrl(
      buildDealLinkWaMessage({
        clientName: createdQt.clientName,
        brandName: createdQt.brandName,
        serviceTitle: createdQt.serviceTitle,
        quotationCode: createdQt.code,
        dealUrl,
        dpAmount: createdQt.dpAmount,
      }),
      createdQt.clientWa,
    );

    return (
      <ModalBlur
        open={open}
        onClose={handleResetAndClose}
        badge={<StatusBadge label="Tautan Penawaran Siap Dikirim" tone="success" />}
        title={`Penawaran ${createdQt.code} Berhasil Dibuat`}
        subtitle="Akun Portal Klien akan otomatis dibuat sistem saat pembayaran DP 50% diverifikasi sah."
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
            <Link
              href="/admin/pembayaran"
              onClick={handleResetAndClose}
              className="inline-flex min-h-10 items-center rounded-xl border border-efika-border bg-white px-4 text-xs font-semibold text-efika-ink hover:bg-efika-linen-soft"
            >
              Kelola di Penawaran &amp; Bayar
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
            <p className="text-xs font-semibold text-efika-muted">Tautan Khusus Penawaran:</p>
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
      badge={<StatusBadge label="Penawaran & Tautan Khusus" tone="blue" />}
      title="Input Brief Deal & Generate Tautan Khusus"
      subtitle="Buat quotation resmi dan tautan SOP/DP untuk klien tanpa perlu membuat password secara manual."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={handleResetAndClose}>
            Batal
          </Button>
          <Button type="submit" form="create-deal-form" variant="blue" size="sm" disabled={submitting}>
            <Link2 className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Memproses..." : "Generate Quotation & Tautan"}
          </Button>
        </>
      }
    >
      <form id="create-deal-form" onSubmit={handleCreate} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Nama Klien / PIC" htmlFor="cd-name" required>
            <Input
              id="cd-name"
              placeholder="Nama lengkap PIC"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
            />
          </FieldGroup>
          <FieldGroup label="Nama Brand" htmlFor="cd-brand" required>
            <Input
              id="cd-brand"
              placeholder="Nama brand klien"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              required
            />
          </FieldGroup>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Email Klien (Untuk Auto-Akun)" htmlFor="cd-email" required>
            <Input
              id="cd-email"
              type="email"
              placeholder="klien@perusahaan.id"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              required
            />
          </FieldGroup>
          <FieldGroup label="WhatsApp Klien" htmlFor="cd-wa" required>
            <Input
              id="cd-wa"
              placeholder="+62 812-xxxx-xxxx"
              value={clientWa}
              onChange={(e) => setClientWa(e.target.value)}
              required
            />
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
            <Input
              id="cd-total"
              type="text"
              inputMode="numeric"
              placeholder="Rp 5.500.000"
              value={totalAmount}
              onChange={(e) => setTotalAmount(formatRupiahInput(e.target.value))}
              className="tabular-nums"
              required
            />
          </FieldGroup>
        </div>

        <FieldGroup
          label="Target Deadline Proyek (Opsional — kosongkan untuk estimasi otomatis +14 hari)"
          htmlFor="cd-deadline"
        >
          <Input
            id="cd-deadline"
            type="date"
            value={targetDeadline}
            onChange={(e) => setTargetDeadline(e.target.value)}
          />
        </FieldGroup>

        <FieldGroup label="Brief Final Hasil Diskusi" htmlFor="cd-brief" required>
          <Textarea
            id="cd-brief"
            placeholder="Ringkas ruang lingkup, deliverable, dan catatan kesepakatan."
            value={scopeBrief}
            onChange={(e) => setScopeBrief(e.target.value)}
            required
          />
        </FieldGroup>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
