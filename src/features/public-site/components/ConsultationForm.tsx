"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldGroup, Input, Select, Textarea } from "@/components/ui/Input";
import { useDemoState } from "@/lib/data/demo-store";
import {
  buildConsultationWaMessage,
  buildWhatsAppUrl,
  type ConsultationBriefPayload,
} from "@/lib/utils";
import { BriefSubmittedModal } from "./BriefSubmittedModal";

const consultationSchema = z.object({
  picName: z.string().min(2, "Masukkan nama lengkap Anda (minimal 2 huruf)."),
  brandName: z.string().min(2, "Masukkan nama brand atau bisnis Anda."),
  email: z.string().email("Format email belum valid (contoh: nama@brand.id)."),
  phoneWa: z.string().min(9, "Masukkan nomor WhatsApp aktif yang bisa dihubungi."),
  serviceCategory: z.string().min(1, "Pilih kategori layanan yang dibutuhkan."),
  targetDuration: z.string().min(1, "Pilih estimasi durasi pengerjaan."),
  budgetRange: z.string().min(1, "Pilih kisaran anggaran proyek."),
  briefSummary: z
    .string()
    .min(15, "Ceritakan singkat kebutuhan desain Anda (minimal 15 karakter)."),
});

interface ConsultationFormProps {
  defaultService?: string;
}

export function ConsultationForm({ defaultService }: ConsultationFormProps) {
  const { state, update } = useDemoState();
  const [modalOpen, setModalOpen] = useState(false);
  const [submittedCode, setSubmittedCode] = useState("LD-044");
  const [submittedPayload, setSubmittedPayload] =
    useState<ConsultationBriefPayload | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationBriefPayload>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      picName: "",
      brandName: "",
      email: "",
      phoneWa: "",
      serviceCategory: defaultService || "Visual Brand Identity",
      targetDuration: "2 - 3 Minggu",
      budgetRange: "Rp 4.500.000 - Rp 6.000.000",
      briefSummary: "",
    },
  });

  const liveValues = watch();
  const directWaUrl = buildWhatsAppUrl(
    liveValues.brandName
      ? buildConsultationWaMessage(liveValues)
      : "Halo Admin Efika Creative, saya ingin berdiskusi langsung mengenai kebutuhan desain brand saya.",
  );

  function onSubmit(values: ConsultationBriefPayload) {
    const nextNum = 44 + state.leads.length;
    const code = `LD-0${nextNum}`;
    update((prev) => ({
      ...prev,
      leads: [
        {
          id: `lead-${Date.now()}`,
          code,
          picName: values.picName,
          brandName: values.brandName,
          email: values.email,
          phoneWa: values.phoneWa,
          serviceCategory: values.serviceCategory,
          targetDuration: values.targetDuration,
          budgetRange: values.budgetRange,
          briefSummary: values.briefSummary,
          source: "web_form",
          status: "baru",
          createdAt: new Date().toISOString(),
        },
        ...prev.leads,
      ],
    }));
    setSubmittedCode(code);
    setSubmittedPayload(values);
    setModalOpen(true);
  }

  return (
    <>
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Nama Lengkap / PIC" htmlFor="picName" required error={errors.picName?.message}>
              <Input id="picName" placeholder="Contoh: Andi Pratama" {...register("picName")} />
            </FieldGroup>
            <FieldGroup label="Nama Brand / Bisnis" htmlFor="brandName" required error={errors.brandName?.message}>
              <Input id="brandName" placeholder="Contoh: Kopi Senja Roastery" {...register("brandName")} />
            </FieldGroup>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Email Aktif" htmlFor="email" required error={errors.email?.message}>
              <Input id="email" type="email" placeholder="nama@brand.id" {...register("email")} />
            </FieldGroup>
            <FieldGroup label="Nomor WhatsApp" htmlFor="phoneWa" required error={errors.phoneWa?.message}>
              <Input id="phoneWa" type="tel" placeholder="+62 812-3456-7890" {...register("phoneWa")} />
            </FieldGroup>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FieldGroup label="Kategori Layanan" htmlFor="serviceCategory" required error={errors.serviceCategory?.message}>
              <Select id="serviceCategory" {...register("serviceCategory")}>
                <option value="Visual Brand Identity">Visual Brand Identity</option>
                <option value="Graphic Design & Kemasan">Graphic Design &amp; Kemasan</option>
                <option value="2D Animation & Motion">2D Animation &amp; Motion</option>
              </Select>
            </FieldGroup>
            <FieldGroup label="Target Durasi" htmlFor="targetDuration" required error={errors.targetDuration?.message}>
              <Select id="targetDuration" {...register("targetDuration")}>
                <option value="1 - 2 Minggu">1 - 2 Minggu</option>
                <option value="2 - 3 Minggu">2 - 3 Minggu</option>
                <option value="3 - 4 Minggu">3 - 4 Minggu</option>
              </Select>
            </FieldGroup>
            <FieldGroup label="Estimasi Anggaran" htmlFor="budgetRange" required error={errors.budgetRange?.message}>
              <Select id="budgetRange" {...register("budgetRange")}>
                <option value="Rp 2.500.000 - Rp 4.000.000">Rp 2,5 jt – Rp 4 jt</option>
                <option value="Rp 4.500.000 - Rp 6.000.000">Rp 4,5 jt – Rp 6 jt</option>
                <option value="Rp 6.000.000 - Rp 10.000.000+">Rp 6 jt – Rp 10 jt+</option>
              </Select>
            </FieldGroup>
          </div>

          <FieldGroup
            label="Ringkasan Kebutuhan / Brief Singkat"
            htmlFor="briefSummary"
            required
            error={errors.briefSummary?.message}
            hint="Cukup ceritakan produk Anda, gaya visual yang disukai, dan deliverable utama."
          >
            <Textarea
              id="briefSummary"
              placeholder="Contoh: Ingin rebranding logo & kemasan pouch 250g/1kg bernuansa hangat editorial agar mudah dikenali di rak retail modern."
              {...register("briefSummary")}
            />
          </FieldGroup>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-efika-border pt-5">
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
            >
              <MessageCircle className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
              Lebih Suka Diskusi Langsung via WA
            </a>
            <Button type="submit" variant="coral" size="md" loading={isSubmitting}>
              Kirim Pengajuan Brief
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </form>
      </Card>

      <BriefSubmittedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        leadCode={submittedCode}
        payload={submittedPayload}
      />
    </>
  );
}
