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
        const response = await ai.models.generateContent({
          model: appEnv.geminiModel,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Kamu adalah Efika AI, konsultan desain untuk Efika Creative Studio (Bandung). Jawab dalam Bahasa Indonesia yang ramah, ringkas, profesional (maks 100 kata). Katalog aktif: ${catalogText || "Visual Brand Identity, Desain Kemasan & Grafis, Animasi 2D"}. Alur kerja: Konsultasi → Tautan Penawaran & SOP/NDA → DP 50% (akun klien otomatis dibuat dengan password sementara) → Produksi & Revisi langsung ke Tim Desain → Pelunasan 50% membuka Master File .ZIP.\n\nPertanyaan: ${message}`,
                },
              ],
            },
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
      } catch {
        // fall through to deterministic studio reply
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
