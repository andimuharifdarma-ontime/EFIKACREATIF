import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { appEnv, isGeminiConfigured } from "@/lib/env";
import { SEED_PORTFOLIOS, SEED_SERVICES } from "@/lib/data/seed-catalog";
import { formatRupiah } from "@/lib/utils";

const chatRequestSchema = z.object({
  message: z.string().min(1).max(800),
});

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) return true;
  bucket.count += 1;
  return false;
}

function pickRecommendedPortfolios(query: string) {
  const q = query.toLowerCase();
  const matches = SEED_PORTFOLIOS.filter(
    (p) =>
      p.isPublished &&
      (q.includes("kopi") || q.includes("f&b") || q.includes("minum") || q.includes("kemasan")
        ? p.industry === "F&B"
        : q.includes("skincare") || q.includes("beauty") || q.includes("fashion")
          ? p.industry === "Fashion & Beauty"
          : q.includes("animasi") || q.includes("video") || q.includes("2d")
            ? p.serviceCategory.includes("2D")
            : true),
  );
  return (matches.length > 0 ? matches : SEED_PORTFOLIOS).slice(0, 2);
}

function buildFallbackAnswer(message: string): string {
  const q = message.toLowerCase();
  if (q.includes("harga") || q.includes("biaya") || q.includes("tarif")) {
    const list = SEED_SERVICES.map(
      (s) => `• ${s.name}: mulai ${formatRupiah(s.basePrice)} (±${s.estimatedDays} hari kerja)`,
    ).join("\n");
    return `Berikut estimasi tarif dasar layanan Efika Creative:\n\n${list}\n\nPembayaran dilakukan berjenjang: DP 50% setelah kesepakatan (deal) & persetujuan SOP, lalu pelunasan 50% setelah desain selesai 100%. Mau lanjut diskusi detail paket lewat WhatsApp Admin?`;
  }
  if (q.includes("bayar") || q.includes("dp") || q.includes("sop") || q.includes("nda")) {
    return "Alur pemesanan di Efika Creative sangat jelas: (1) Diskusi kebutuhan lewat WA/Form Brief tanpa login, (2) Setelah deal, Admin kirim Tautan Khusus berisi Quotation PDF, persetujuan SOP & opsi NDA, (3) Bayar DP 50% agar proyek berjalan dan akun Portal Klien aktif otomatis, (4) Setelah desain 100% & lunas, seluruh berkas master (.ZIP, Figma, Google Drive) otomatis terbuka.";
  }
  return "Terima kasih sudah menghubungi Efika Creative! Kami membantu kebutuhan Visual Brand Identity, Graphic Design & Kemasan siap cetak, serta 2D Animation. Di bawah ini beberapa referensi karya yang paling relevan dengan pertanyaan Anda — atau Anda bisa langsung lanjut diskusi harga & jadwal bersama Admin kami via WhatsApp.";
}

export async function POST(request: Request) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan dalam 1 menit. Coba sebentar lagi." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Pertanyaan tidak boleh kosong (maksimal 800 karakter)." },
        { status: 400 },
      );
    }

    const userMessage = parsed.data.message.trim();
    const recommendations = pickRecommendedPortfolios(userMessage);

    if (!isGeminiConfigured()) {
      return NextResponse.json({
        reply: buildFallbackAnswer(userMessage),
        recommendations,
        provider: "efika-knowledge-fallback",
      });
    }

    const ai = new GoogleGenAI({ apiKey: appEnv.geminiApiKey });
    const systemPrompt = [
      "Anda adalah Efika AI, asisten konsultasi resmi 24/7 milik Efika Creative Studio (Indonesia).",
      "Jawab selalu dalam Bahasa Indonesia yang hangat, ringkas, profesional, tanpa jargon teknis berlebihan.",
      "Layanan resmi: Visual Brand Identity (mulai Rp 4.500.000, 14 hari), Graphic Design & Kemasan (mulai Rp 2.500.000, 10 hari), 2D Animation & Motion (mulai Rp 6.000.000, 21 hari).",
      "Alur resmi: eksplorasi publik bebas login -> diskusi WA/Form Brief -> deal -> Admin kirim Tautan Khusus SOP/NDA & DP 50% -> akun Portal Klien otomatis aktif pasca-DP -> revisi langsung ke Tim Desain -> pelunasan 50% membuka Master File .ZIP.",
      "ATURAN KEAMANAN: Jangan pernah mengarang harga final yang mengikat, jangan membocorkan data klien privat, dan arahkan pertanyaan negosiasi/khusus ke WhatsApp Admin.",
    ].join("\n");

    const result = await ai.models.generateContent({
      model: appEnv.geminiModel,
      contents: userMessage,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 350,
        temperature: 0.4,
      },
    });

    return NextResponse.json({
      reply: result.text || buildFallbackAnswer(userMessage),
      recommendations,
      provider: "gemini-api",
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          "Maaf, layanan Efika AI sedang sibuk sesaat. Anda bisa langsung berkonsultasi dengan Admin kami via WhatsApp untuk respons cepat.",
        recommendations: SEED_PORTFOLIOS.slice(0, 2),
        provider: "error-fallback",
      },
      { status: 200 },
    );
  }
}
