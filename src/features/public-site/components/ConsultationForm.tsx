"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Upload } from "lucide-react";
import { updateDemoState } from "@/lib/data/demo-store";
import {
  buildConsultationWaMessage,
  buildWhatsAppUrl,
  cn,
  type ConsultationBriefPayload,
} from "@/lib/utils";
import { BriefSubmittedModal } from "./BriefSubmittedModal";
import { ConsultationEstimateCard } from "./ConsultationEstimateCard";

const SERVICE_PILLS = [
  { label: "Visual Brand Identity", price: "Rp 4.500.000" },
  { label: "Kemasan Retail", price: "Rp 2.800.000" },
  { label: "Media Sosial", price: "Rp 1.800.000" },
  { label: "Animasi 2D", price: "Rp 3.500.000" },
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
  const [budgetRange, setBudgetRange] = useState("Rp 4.500.000 - Rp 6.000.000");
  const [briefSummary, setBriefSummary] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    leadCode: string;
    payload: ConsultationBriefPayload;
  } | null>(null);

  const selectedPrice =
    SERVICE_PILLS.find((s) => s.label === serviceCategory)?.price ?? "Rp 4.500.000";

  const currentPayload: ConsultationBriefPayload = {
    picName: picName || "Calon Klien",
    brandName: brandName || "Brand Anda",
    email: email || "-",
    phoneWa: phoneWa || "-",
    serviceCategory,
    targetDuration,
    budgetRange,
    briefSummary: briefSummary || "Ingin berdiskusi kebutuhan desain visual.",
  };

  const waUrl = buildWhatsAppUrl(buildConsultationWaMessage(currentPayload));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!picName.trim() || !brandName.trim() || !email.trim() || !phoneWa.trim()) {
      setError("Mohon lengkapi nama PIC, nama brand, email, dan nomor WhatsApp aktif.");
      return;
    }
    const leadCode = `LD-2026-${Math.floor(100 + Math.random() * 899)}`;
    const payload: ConsultationBriefPayload = {
      picName: picName.trim(),
      brandName: brandName.trim(),
      email: email.trim(),
      phoneWa: phoneWa.trim(),
      serviceCategory,
      targetDuration,
      budgetRange: budgetRange.trim(),
      briefSummary: briefSummary.trim() || "Pengajuan brief dari form publik.",
    };

    updateDemoState((prev) => ({
      ...prev,
      leads: [
        {
          id: `lead-${Date.now()}`,
          code: leadCode,
          ...payload,
          source: "web_form",
          status: "baru",
          createdAt: new Date().toISOString(),
        },
        ...prev.leads,
      ],
    }));

    setError("");
    setSubmitted({ leadCode, payload });
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-[16px] border border-[#e4ddd6] bg-white p-6 sm:p-7 space-y-[18px]"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Nama Lengkap / PIC
              </span>
              <input
                type="text"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                placeholder="Andi Pratama"
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:border-[#ff4632] focus:outline-none"
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Nama Brand / Bisnis
              </span>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Kopi Senja Roastery"
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:border-[#ff4632] focus:outline-none"
                required
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Email Aktif (Untuk Tautan Penawaran)
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="andi@kopisenja.id"
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:border-[#ff4632] focus:outline-none"
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Nomor WhatsApp
              </span>
              <input
                type="tel"
                value={phoneWa}
                onChange={(e) => setPhoneWa(e.target.value)}
                placeholder="+62 812-3456-7890"
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:border-[#ff4632] focus:outline-none"
                required
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[#1c1c1e]">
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
                      ? "bg-[#1c1c1e] font-semibold text-white"
                      : "border border-[#e4ddd6] bg-white font-medium text-[#57534e] hover:text-[#1c1c1e]",
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[#1c1c1e]">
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
                      ? "bg-[#1c1c1e] font-semibold text-white"
                      : "border border-[#e4ddd6] bg-white font-medium text-[#57534e] hover:text-[#1c1c1e]",
                  )}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="block text-[13px] font-semibold text-[#1c1c1e]">
              Target Anggaran (Estimasi)
            </span>
            <input
              type="text"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-[13px] font-semibold text-[#1c1c1e]">
              Ringkasan Brief &amp; Referensi Gaya Visual
            </span>
            <textarea
              rows={3}
              value={briefSummary}
              onChange={(e) => setBriefSummary(e.target.value)}
              placeholder="Ingin rebranding logo, kemasan pouch 250g & 1kg, nuansa hangat editorial yang mudah dikenali di rak retail modern."
              className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[13.5px] text-[#1c1c1e] placeholder:text-[#8a847d] focus:border-[#ff4632] focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-3 rounded-[12px] border border-[#e4ddd6] bg-[#f4ece6] p-4 cursor-pointer">
            <Upload className="h-[18px] w-[18px] shrink-0 text-[#ff4632]" strokeWidth={1.85} />
            <span className="text-[13px] font-medium text-[#57534e]">
              {attachmentName
                ? `Lampiran terpilih: ${attachmentName}`
                : "Lampiran Referensi (Opsional · PDF / PNG / Link Moodboard)"}
            </span>
            <input
              type="file"
              className="sr-only"
              onChange={(e) => setAttachmentName(e.target.files?.[0]?.name ?? "")}
            />
          </label>

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27] cursor-pointer"
            >
              <span>Kirim Pengajuan Brief</span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
            >
              <span>Lebih Suka Diskusi via WA</span>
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
