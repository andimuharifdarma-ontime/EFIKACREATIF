"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";

const CYCLING_PROMPTS = [
  "Referensi kemasan kopi artisan yang menonjol di rak ritel...",
  "Bagaimana alur rebranding identitas visual di Efika Creative?",
  "Butuh video animasi 2D explainer untuk peluncuran produk baru...",
  "Berapa estimasi waktu pengerjaan brand guidelines lengkap?",
];

export function VanishPromptBar() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [prompt, setPrompt] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [vanishing, setVanishing] = useState(false);

  useEffect(() => {
    if (reduced || prompt.length > 0) return;
    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % CYCLING_PROMPTS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [reduced, prompt.length]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    if (!q) {
      router.push("/ai");
      return;
    }

    if (reduced) {
      router.push(`/ai?q=${encodeURIComponent(q)}`);
      return;
    }

    setVanishing(true);
    window.setTimeout(() => {
      router.push(`/ai?q=${encodeURIComponent(q)}`);
    }, 240);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-3.5 transition-colors focus-within:border-[#ff4632]"
    >
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#ff4632]/12 text-[#ff4632]">
          <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>

        <div className="relative flex-1 min-w-0 h-10 flex items-center">
          <motion.input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Tanya Efika AI tentang arah visual, layanan, atau studi kasus"
            animate={
              vanishing
                ? { opacity: 0, x: 18, filter: "blur(4px)" }
                : { opacity: 1, x: 0, filter: "blur(0px)" }
            }
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 w-full bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[var(--pub-ink)] focus:outline-none"
          />

          {!prompt && (
            <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={placeholderIdx}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  className="truncate text-[14px] sm:text-[14.5px] text-[var(--pub-muted)]"
                >
                  {CYCLING_PROMPTS[placeholderIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[var(--pub-pill-bg)] px-[18px] text-[13.5px] font-semibold text-[var(--pub-pill-ink)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer"
      >
        <span>Tanya Efika AI</span>
        <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
      </button>
    </form>
  );
}
