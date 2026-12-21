"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import {
  buildConsultationWaMessage,
  buildWhatsAppUrl,
  cn,
  formatRupiahInput,
  type ConsultationBriefPayload,
} from "@/lib/utils";
import { BriefSubmittedModal } from "./BriefSubmittedModal";
import { ConsultationEstimateCard } from "./ConsultationEstimateCard";

const SERVICE_PILLS = [
  { label: "Visual Brand Identity", price: "Mulai Rp 4.500.000" },
  { label: "Kemasan Retail", price: "Mulai Rp 2.800.000" },
  { label: "Media Sosial", price: "Mulai Rp 1.800.000" },
  { label: "Animasi 2D", price: "Mulai Rp 3.500.000" },
];

const DURATION_PILLS = [
  "2 - 3 Minggu",
  "1 Bulan",
  "Fleksibel",
  "Ajukan Diskusi / Meeting",
];

export function ConsultationForm({ initialService }: { initialService?: string }) {
  const [picName, setPicName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneWa, setPhoneWa] = useState("");
  const [serviceCategory, setServiceCategory] = useState(
    SERVICE_PILLS.find((s) => initialService?.includes(s.label))?.label ??
      SERVICE_PILLS[0].label,
  );
  const [targetDuration, setTargetDuration] = useState(DURATION_PILLS[0]);
  const [targetDeadline, setTargetDeadline] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [briefSummary, setBriefSummary] = useState("");
  const [attachment, setAttachment] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setHydrated(true);
  }, []);
  const [submitted, setSubmitted] = useState<{
    leadCode: string;
    payload: ConsultationBriefPayload;
  } | null>(null);

  const selectedPrice =
    SERVICE_PILLS.find((s) => s.label === serviceCategory)?.price ?? "Sesuai ruang lingkup";

  const currentPayload: ConsultationBriefPayload = {
    picName: picName || "Calon Klien",
    brandName: brandName || "Brand Anda",
    email: email || "-",
    phoneWa: phoneWa || "-",
    serviceCategory,
    targetDuration,
    budgetRange: budgetRange || "Diskusi saat konsultasi",
    briefSummary: briefSummary || "Ingin berdiskusi kebutuhan desain visual.",
  };

  const adminWa = useStudioWaPhone();
  const waUrl = buildWhatsAppUrl(buildConsultationWaMessage(currentPayload), adminWa);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!picName.trim() || !brandName.trim() || !email.trim() || !phoneWa.trim()) {
      setError("Mohon lengkapi nama PIC, nama brand, email, dan nomor WhatsApp aktif.");
      return;
    }

    setSubmitting(true);
    setError("");
    const payload: ConsultationBriefPayload = {
      picName: picName.trim(),
      brandName: brandName.trim(),
      email: email.trim(),
      phoneWa: phoneWa.trim(),
      serviceCategory,
      targetDuration,
      budgetRange: budgetRange.trim() || "Diskusi saat konsultasi",
      briefSummary: briefSummary.trim() || "Pengajuan brief dari halaman konsultasi.",
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          ...(targetDeadline ? { targetDeadline } : {}),
          attachmentUrl: attachment?.url,
          attachmentName: attachment?.fileName,
          source: "web_form",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pengajuan brief.");
        return;
      }

      setSubmitted({ leadCode: data.lead.code, payload });
      setPicName("");
      setBrandName("");
      setEmail("");
      setPhoneWa("");
      setBudgetRange("");
      setBriefSummary("");
      setAttachment(null);
    } catch {
      setError("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-[10px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] px-3.5 py-2.5 text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:border-[#ff4632] focus:outline-none";

  return (
    <>
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 sm:p-7 space-y-[18px] transition-colors duration-300"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">Nama Lengkap / PIC</span>
              <input type="text" value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Nama lengkap Anda" className={inputCls} required />
            </label>
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">Nama Brand / Bisnis</span>
              <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Nama merek atau usaha" className={inputCls} required />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">Email Aktif</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@brandanda.id" className={inputCls} required />
            </label>
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">Nomor WhatsApp</span>
              <input type="tel" value={phoneWa} onChange={(e) => setPhoneWa(e.target.value)} placeholder="+62 812-xxxx-xxxx" className={inputCls} required />
            </label>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">
              Kategori Layanan yang Dibutuhkan
            </span>
            <div className="flex flex-wrap gap-2">
              {SERVICE_PILLS.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setServiceCategory(pill.label)}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[12.5px] transition-colors cursor-pointer",
                    serviceCategory === pill.label
                      ? "bg-[var(--pub-pill-bg)] font-semibold text-[var(--pub-pill-ink)]"
                      : "border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">
              Target Durasi Pengerjaan
            </span>
            <div className="flex flex-wrap gap-2">
              {DURATION_PILLS.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setTargetDuration(dur)}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[12.5px] transition-colors cursor-pointer",
                    targetDuration === dur
                      ? "bg-[var(--pub-pill-bg)] font-semibold text-[var(--pub-pill-ink)]"
                      : "border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)]",
                  )}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">
                Target Tanggal Selesai (Opsional)
              </span>
              <input
                type="date"
                value={targetDeadline}
                onChange={(e) => setTargetDeadline(e.target.value)}
                className={inputCls}
              />
              <span className="block text-[11px] text-[var(--pub-muted)]">
                Kosongkan jika fleksibel mengikuti jadwal studio
              </span>
            </label>
            <label className="block space-y-1.5">
              <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">
                Kisaran Anggaran (Opsional)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={budgetRange}
                onChange={(e) => setBudgetRange(formatRupiahInput(e.target.value))}
                placeholder="Contoh: Rp 5.000.000"
                className={`${inputCls} tabular-nums`}
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="block text-[13px] font-semibold text-[var(--pub-ink)]">
              Ringkasan Brief &amp; Referensi Gaya Visual
            </span>
            <textarea
              rows={3}
              value={briefSummary}
              onChange={(e) => setBriefSummary(e.target.value)}
              placeholder="Ceritakan singkat tentang produk, target audiens, dan hasil visual yang diharapkan."
              className={inputCls}
            />
          </label>

          <FileUploadField
            label="Lampiran Referensi / Brief PDF (Opsional)"
            category="brief_attachment"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            helperText="Unggah moodboard, logo lama, brief PDF (maks. 4 MB), atau tempel tautan Google Drive / Figma"
            allowReferenceUrl
            value={attachment}
            onUploaded={setAttachment}
          />

          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              disabled={!hydrated || submitting}
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-transform duration-150 active:scale-[0.97] hover:bg-[#e53a27] disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? "Mengirim..." : "Kirim Pengajuan Brief"}</span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] px-[18px] py-[11px] text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
            >
              <span>Diskusi via WhatsApp</span>
              <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </a>
          </div>
        </form>

        <ConsultationEstimateCard
          serviceCategory={serviceCategory}
          targetDuration={targetDuration}
          selectedPrice={selectedPrice}
        />
      </div>

      <BriefSubmittedModal
        open={Boolean(submitted)}
        onClose={() => setSubmitted(null)}
        leadCode={submitted?.leadCode ?? ""}
        payload={submitted?.payload ?? null}
      />
    </>
  );
}
