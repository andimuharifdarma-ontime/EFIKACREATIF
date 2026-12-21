import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { appEnv } from "./env";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRupiahInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const formatted = new Intl.NumberFormat("id-ID").format(Number(digits));
  return `Rp ${formatted}`;
}

export function formatDateId(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatDateWib(isoDate: string): string {
  return `${formatDateId(isoDate)} WIB`;
}

export function formatDateTimeWib(isoDate: string): string {
  const date = new Date(isoDate);
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

export function formatDeadlineCountdown(deadlineIso: string, now = new Date()): {
  label: string;
  isUrgent: boolean;
  daysLeft: number;
} {
  const target = new Date(deadlineIso);
  const diffMs = target.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return { label: `Terlewat ${Math.abs(daysLeft)} hari`, isUrgent: true, daysLeft };
  }
  if (daysLeft === 0) {
    return { label: "Deadline Hari Ini", isUrgent: true, daysLeft };
  }
  if (daysLeft <= 3) {
    return { label: `H-${daysLeft} Urgent`, isUrgent: true, daysLeft };
  }
  return { label: `H-${daysLeft}`, isUrgent: false, daysLeft };
}

export function normalizeWhatsAppPhone(phone?: string | null): string {
  const fallback = appEnv.adminWaPhone.replace(/[^\d]/g, "");
  const digits = (phone ?? "").replace(/[^\d]/g, "");
  if (!digits) return fallback;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function formatWhatsAppDisplay(phone?: string | null): string {
  const digits = normalizeWhatsAppPhone(phone);
  if (digits.startsWith("62") && digits.length >= 10) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppUrl(message: string, phone?: string | null): string {
  const sanitizedPhone = normalizeWhatsAppPhone(phone);
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}

export interface ConsultationBriefPayload {
  picName: string;
  brandName: string;
  email: string;
  phoneWa: string;
  serviceCategory: string;
  targetDuration: string;
  budgetRange: string;
  briefSummary: string;
}

export function buildConsultationWaMessage(payload: ConsultationBriefPayload): string {
  return [
    "Halo Admin Efika Creative, saya ingin mengajukan brief proyek desain:",
    "",
    `- Nama / PIC: ${payload.picName}`,
    `- Brand / Bisnis: ${payload.brandName}`,
    `- Email: ${payload.email}`,
    `- No. WhatsApp: ${payload.phoneWa}`,
    `- Kategori Layanan: ${payload.serviceCategory}`,
    `- Target Durasi: ${payload.targetDuration}`,
    `- Estimasi Anggaran: ${payload.budgetRange}`,
    `- Ringkasan Brief: ${payload.briefSummary}`,
    "",
    "Mohon informasi jadwal diskusi selanjutnya. Terima kasih!",
  ].join("\n");
}

export function buildDealLinkWaMessage(params: {
  clientName: string;
  brandName: string;
  serviceTitle: string;
  quotationCode: string;
  dealUrl: string;
  dpAmount: number;
}): string {
  return [
    `Halo Kak ${params.clientName} (${params.brandName}), terima kasih atas diskusinya!`,
    `Berikut Tautan Khusus Penawaran & Persetujuan SOP untuk proyek ${params.serviceTitle} (${params.quotationCode}):`,
    "",
    params.dealUrl,
    "",
    `Setelah menyetujui SOP dan pembayaran DP 50% (${formatRupiah(params.dpAmount)}) diverifikasi, akun Portal Klien Anda akan aktif secara otomatis. Terima kasih!`,
  ].join("\n");
}

export function buildTempPasswordWaMessage(params: {
  clientName: string;
  email: string;
  tempPassword: string;
}): string {
  return [
    `Halo Kak ${params.clientName}, berikut akses Password Sementara untuk Portal Klien Efika Creative:`,
    "",
    `- Email: ${params.email}`,
    `- Password Sementara (1x pakai): ${params.tempPassword}`,
    "",
    "Silakan login, lalu sistem akan mengarahkan Anda untuk membuat password pribadi baru. Terima kasih!",
  ].join("\n");
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
