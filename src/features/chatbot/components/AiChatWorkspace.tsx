"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PortfolioItem } from "@/lib/domain/types";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  recommendations?: PortfolioItem[];
}

const QUICK_PROMPTS = [
  "Saya ingin rebranding logo & kemasan kopi UMKM, estimasi berapa?",
  "Bagaimana alur pembayaran DP 50%, SOP, dan pelunasan di Efika?",
  "Contoh karya desain kemasan skincare atau F&B yang pernah dibuat?",
  "Apakah Efika melayani video animasi 2D untuk produk kesehatan?",
];

interface AiChatWorkspaceProps {
  initialQuery?: string;
}

export function AiChatWorkspace({ initialQuery }: AiChatWorkspaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Saya Efika AI, asisten konsultasi 24/7 Efika Creative. Apa yang kamu butuhkan hari ini? Tanyakan estimasi paket, contoh portofolio sesuai industri, atau alur kerja studio kami.",
    },
  ]);
  const [input, setInput] = useState(initialQuery ?? "");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as {
        reply: string;
        recommendations?: PortfolioItem[];
      };
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply,
          recommendations: data.recommendations,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "Koneksi sempat terputus. Silakan coba lagi atau lanjut langsung ke WhatsApp Admin kami.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery?.trim()) {
      void sendMessage(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.text;
  const escalationWaUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya baru saja berkonsultasi dengan Efika AI mengenai: "${lastUserMsg ?? "kebutuhan desain brand kami"}". Boleh lanjut diskusi langsung?`,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-8 p-0 overflow-hidden flex flex-col min-h-[540px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-efika-border bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-efika-coral-soft text-efika-coral">
              <Sparkles className="h-4.5 w-4.5" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-bold text-efika-ink">Efika AI Assistant</p>
              <p className="text-xs text-efika-muted">Didukung Google Gemini API · Rekomendasi Karya</p>
            </div>
          </div>
          <StatusBadge label="Online 24/7" tone="success" />
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-efika-canvas/60 p-5 sm:p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.role === "user" ? "flex justify-end" : "flex flex-col gap-3"}
            >
              <div
                className={
                  msg.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-efika-raisin px-4 py-3 text-sm text-white leading-relaxed"
                    : "max-w-[90%] rounded-2xl rounded-bl-md border border-efika-border bg-white px-4 py-3.5 text-sm text-efika-ink leading-relaxed whitespace-pre-line"
                }
              >
                {msg.text}
              </div>

              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 max-w-[90%]">
                  {msg.recommendations.map((pf) => (
                    <Link
                      key={pf.id}
                      href={`/portofolio/${pf.slug}`}
                      className="rounded-xl border border-efika-border bg-white p-3.5 hover:border-efika-coral transition-colors"
                    >
                      <p className="text-[11px] font-semibold text-efika-coral">
                        {pf.industry} · {pf.year}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-efika-ink">
                        {pf.clientBrand}
                      </p>
                      <p className="mt-1 text-xs text-efika-secondary line-clamp-2">
                        {pf.summary}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-efika-border bg-white px-4 py-2.5 text-xs text-efika-muted">
              Efika AI sedang menyiapkan jawaban &amp; rekomendasi karya...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-efika-border bg-white p-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis pertanyaan seputar layanan, harga, atau contoh karya..."
            aria-label="Ketik pesan ke Efika AI"
            className="min-h-11 flex-1 rounded-xl border border-efika-border bg-efika-canvas px-4 text-sm text-efika-ink placeholder:text-efika-muted focus:border-efika-coral focus:outline-none"
          />
          <Button type="submit" variant="coral" size="md" loading={loading}>
            <Send className="h-4 w-4" strokeWidth={1.75} />
            Kirim
          </Button>
        </form>
      </Card>

      <div className="lg:col-span-4 space-y-5">
        <Card className="space-y-3">
          <h2 className="text-sm font-bold text-efika-ink">Pertanyaan Populer</h2>
          <div className="flex flex-col gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                className="rounded-xl border border-efika-border bg-efika-canvas px-3.5 py-2.5 text-left text-xs font-medium text-efika-secondary hover:border-efika-coral hover:text-efika-ink transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </Card>

        <Card tone="warm" className="space-y-3.5">
          <h2 className="text-base font-bold text-efika-ink">
            Butuh Negosiasi Harga atau Diskusi Khusus?
          </h2>
          <p className="text-xs text-efika-secondary leading-relaxed">
            Lanjutkan percakapan langsung dengan Admin Efika Creative via WhatsApp — konteks
            konsultasi AI Anda otomatis ikut terlampir.
          </p>
          <a
            href={escalationWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-semibold text-white hover:bg-[#166534] transition-colors"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
            Eskalasi ke WhatsApp Admin
          </a>
          <Link
            href="/konsultasi"
            className="flex min-h-10 w-full items-center justify-center gap-1 rounded-xl border border-efika-border bg-white text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
          >
            Atau Isi Form Brief Mandiri
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </Card>
      </div>
    </div>
  );
}
