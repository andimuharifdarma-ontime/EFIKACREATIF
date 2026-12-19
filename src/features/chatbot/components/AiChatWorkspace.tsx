"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Send, Sparkles } from "lucide-react";
import type { PortfolioItem } from "@/lib/domain/types";
import { buildWhatsAppUrl } from "@/lib/utils";
import { AiFormattedText } from "./AiFormattedText";

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  recommendations?: PortfolioItem[];
}

const FAQ_PROMPTS = [
  "Berapa lama pengerjaan logo & brand book?",
  "Bagaimana sistem pembayaran DP & pelunasan?",
  "Apakah bisa minta NDA agar karya tidak dipublikasi?",
  "Tampilkan contoh desain F&B dan Pendidikan",
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    sender: "ai",
    text: "Halo! Apa yang kamu butuhkan hari ini? Ceritakan jenis bisnis, kebutuhan desain, atau pertanyaan soal alur kerja studio — saya siap membantu.",
  },
];

export function AiChatWorkspace({ initialQuery }: { initialQuery?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [activeMode, setActiveMode] = useState<"gemini" | "studio" | null>(null);
  const didRunInitial = useRef(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const historyPayload = messages
      .slice(-10)
      .map((m) => ({ sender: m.sender, text: m.text }));

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: historyPayload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            sender: "ai",
            text: data.error || "Permintaan belum dapat diproses saat ini.",
          },
        ]);
        return;
      }
      if (data.mode === "gemini" || data.mode === "studio") {
        setActiveMode(data.mode);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: "ai",
          text: data.reply || "Terima kasih! Silakan lanjut diskusi detail via WA Admin.",
          recommendations: data.recommendations,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "ai",
          text: "Koneksi Efika AI sedang sibuk. Anda bisa langsung lanjut diskusi bersama Admin via WhatsApp.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery && !didRunInitial.current) {
      didRunInitial.current = true;
      void sendQuestion(initialQuery);
    }
  }, [initialQuery]);

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya baru saja berkonsultasi dengan Efika AI mengenai kebutuhan desain visual. Boleh lanjut diskusi langsung?",
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8 rounded-[18px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 sm:p-7 space-y-4 transition-colors duration-300">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-[var(--pub-coral-soft)] text-[#ff4632]">
              <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </span>
            <div>
              <h1 className="text-[16px] font-bold text-[var(--pub-ink)]">
                Efika AI Assistant (Gemini API · 24/7)
              </h1>
              <p className="text-[12.5px] text-[var(--pub-muted)]">
                Tanya FAQ layanan, estimasi harga, atau minta rekomendasi portofolio.
              </p>
            </div>
          </div>
          <span className="rounded-[6px] bg-[var(--pub-success-soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--pub-success-ink)]">
            {activeMode === "gemini" ? "Gemini Aktif · 24/7" : "Online 24/7"}
          </span>
        </div>

        <div className="h-px w-full bg-[var(--pub-border)]" />

        <div className="space-y-4">
          {messages.map((msg) =>
            msg.sender === "user" ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[480px] rounded-[14px] bg-[var(--pub-pill-bg)] p-3.5 text-[14px] leading-[1.5] text-[var(--pub-pill-ink)]">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div
                key={msg.id}
                className="rounded-[14px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] p-4 space-y-3"
              >
                <p className="text-[11.5px] font-bold text-[#ff4632]">
                  {msg.recommendations
                    ? "Efika AI · Rekomendasi Portofolio Otomatis"
                    : "Efika AI"}
                </p>
                <AiFormattedText text={msg.text} />

                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {msg.recommendations.map((rec) => (
                      <Link
                        key={rec.id}
                        href={`/portofolio/${rec.slug}`}
                        className="flex items-center gap-3 rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-2.5 hover:border-[#ff4632] transition-colors"
                      >
                        <img
                          src={rec.imageUrl}
                          alt={rec.clientBrand}
                          className="h-16 w-16 shrink-0 rounded-[8px] object-cover"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-[14px] font-bold text-[var(--pub-ink)]">
                            {rec.clientBrand}
                          </p>
                          <p className="truncate text-[12px] text-[var(--pub-muted)]">
                            {rec.tagLabel}
                          </p>
                          <p className="text-[12px] font-semibold text-[#ff4632]">
                            Buka Studi Kasus
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-coral-soft)] p-3.5">
          <p className="text-[13px] font-semibold text-[var(--pub-ink)]">
            Butuh diskusi harga khusus atau jadwal meeting langsung?
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27] transition-colors"
          >
            <span>Lanjut ke WhatsApp Admin</span>
            <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </a>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="flex items-center gap-2 rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] p-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik pertanyaan Anda tentang layanan, harga, atau SOP..."
            className="flex-1 bg-transparent px-2 text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!hydrated || loading}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--pub-pill-bg)] px-[18px] py-[11px] text-[13.5px] font-semibold text-[var(--pub-pill-ink)] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <span>{loading ? "..." : "Kirim"}</span>
            <Send className="h-[15px] w-[15px]" strokeWidth={2} />
          </button>
        </form>
      </div>

      <aside className="lg:col-span-4 rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5 space-y-3.5 transition-colors duration-300">
        <h2 className="text-[16px] font-bold text-[var(--pub-ink)]">Pertanyaan Populer (FAQ)</h2>
        <div className="space-y-2.5">
          {FAQ_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendQuestion(q)}
              className="w-full rounded-[10px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] p-3 text-left text-[13px] leading-[1.45] text-[var(--pub-secondary)] hover:border-[#ff4632] hover:text-[var(--pub-ink)] transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="h-px w-full bg-[var(--pub-border)]" />
        <Link
          href="/konsultasi"
          className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] px-[18px] py-[11px] text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
        >
          <span>Isi Form Konsultasi Singkat</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </Link>
      </aside>
    </div>
  );
}
