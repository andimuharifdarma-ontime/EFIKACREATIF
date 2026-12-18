import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { appEnv, isGeminiConfigured } from "@/lib/env";
import { getPrisma } from "@/lib/db/prisma";
import { mapPortfolioRow, mapServiceRow } from "@/lib/db/workspace-mapper";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";
import type { PortfolioItem, ServiceItem } from "@/lib/domain/types";

const chatSchema = z.object({
  message: z.string().trim().min(2).max(800),
  history: z
    .array(
      z.object({
        sender: z.enum(["user", "ai"]),
        text: z.string().trim().min(1).max(1200),
      }),
    )
    .max(12)
    .optional(),
});

function pickRecommendations(query: string, portfolios: PortfolioItem[]): PortfolioItem[] {
  const q = query.toLowerCase();
  const matches = portfolios.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.industry.toLowerCase().includes(q) ||
      p.serviceCategory.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q),
  );
  return (matches.length > 0 ? matches : portfolios).slice(0, 2);
}

function buildFallbackReply(
  query: string,
  services: ServiceItem[],
  portfolios: PortfolioItem[],
): string {
  const q = query.toLowerCase();
  if (q.includes("harga") || q.includes("biaya") || q.includes("paket")) {
    if (services.length === 0) {
      return "Kami menyediakan layanan Visual Brand Identity, Desain Kemasan & Grafis, serta Animasi 2D. Untuk rincian paket dan estimasi biaya yang pas dengan kebutuhan brand Anda, silakan ajukan brief atau hubungi Admin via WhatsApp.";
    }
    const list = services
      .map((s) => `• ${s.name}: mulai ${formatRupiah(s.basePrice)} (${s.durationLabel})`)
      .join("\n");
    return `Berikut acuan layanan aktif di Efika Creative:\n${list}\n\nSemua proyek berjalan dengan skema DP 50% di awal dan pelunasan 50% sebelum penyerahan master file.`;
  }
  if (q.includes("nda") || q.includes("rahasia")) {
    return "Anda dapat mengaktifkan opsi kerahasiaan NDA pada Tautan Penawaran atau di Portal Klien. Karya dengan status NDA dikunci otomatis agar tidak dipublikasikan ke portofolio publik.";
  }
  const pfNote =
    portfolios.length > 0
      ? " Saya juga menyertakan referensi portofolio yang relevan di bawah ini."
      : "";
  return `Terima kasih sudah menyapa Efika Creative! Ceritakan jenis bisnis dan kebutuhan desain Anda (Brand Identity, Kemasan, atau Animasi 2D) agar kami bisa membantu merumuskan arah visualnya.${pfNote}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak valid." }, { status: 400 });
    }

    const message = parsed.data.message;
    const prisma = getPrisma();
    const [svcRows, pfRows] = prisma
      ? await Promise.all([
          prisma.servicePackage.findMany({ where: { isActive: true } }),
          prisma.portfolioShowcase.findMany({ where: { isPublished: true } }),
        ])
      : [[], []];

    const services = svcRows.map(mapServiceRow);
    const portfolios = pfRows.map(mapPortfolioRow);
    const recommendations = pickRecommendations(message, portfolios);
    const waEscalationUrl = buildWhatsAppUrl(
      `Halo Admin Efika Creative, saya baru berdiskusi dengan Efika AI mengenai: "${message}". Boleh lanjut konsultasi?`,
    );

    if (isGeminiConfigured()) {
      try {
        const ai = new GoogleGenAI({ apiKey: appEnv.geminiApiKey });
        const catalogText = services
          .map((s) => `${s.name} (mulai ${formatRupiah(s.basePrice)}, ${s.durationLabel})`)
          .join("; ");
        const systemInstruction =
          `Kamu adalah Efika AI, konsultan kreatif resmi untuk Efika Creative Studio (Bandung, Indonesia). ` +
          `Jawab dalam Bahasa Indonesia yang hangat, natural, profesional, jelas, dan ringkas (maksimal 120 kata, gunakan poin singkat bila perlu). ` +
          `Layanan utama: ${catalogText || "Visual Brand Identity (logo, warna, tipografi, brand book), Packaging & Graphic (kemasan retail CMYK & collateral), serta 2D Animation & Motion (karakter, storyboard, explainer)"}. ` +
          `Alur kerja resmi Efika: Konsultasi Brief (/konsultasi) → Tautan Penawaran Privat & SOP/NDA → DP 50% (akun Portal Klien langsung aktif dengan password sementara) → Produksi & Revisi langsung bersama Tim Desainer Bandung → Pelunasan 50% membuka seluruh Master File penuh (.ZIP/AI/PDF/PNG/MP4). ` +
          `Jangan mengarang harga fiktif jika layanan belum tercantum di katalog; arahkan ke form konsultasi atau WhatsApp Admin untuk penawaran spesifik.`;

        const priorTurns = (parsed.data.history ?? []).slice(-10).map((turn) => ({
          role: turn.sender === "user" ? ("user" as const) : ("model" as const),
          parts: [{ text: turn.text }],
        }));

        const response = await ai.models.generateContent({
          model: appEnv.geminiModel,
          config: { systemInstruction },
          contents: [
            ...priorTurns,
            { role: "user", parts: [{ text: message }] },
          ],
        });
        const text = response.text?.trim();
        if (text) {
          return NextResponse.json({
            reply: text,
            recommendations,
            waEscalationUrl,
            mode: "gemini",
          });
        }
      } catch (err) {
        console.error("[Efika AI] Gemini request failed:", err);
      }
    }

    return NextResponse.json({
      reply: buildFallbackReply(message, services, portfolios),
      recommendations,
      waEscalationUrl,
      mode: "studio",
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pesan." }, { status: 500 });
  }
}
