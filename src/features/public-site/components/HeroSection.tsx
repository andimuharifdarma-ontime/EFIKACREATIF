"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Play, Sparkles } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

export function HeroSection() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya tertarik dengan layanan desain visual di website Efika Creative. Boleh konsultasi sebentar?",
  );

  function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    router.push(q ? `/ai?q=${encodeURIComponent(q)}` : "/ai");
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-12 sm:px-8 lg:px-[80px] lg:pt-[56px] lg:pb-[48px] space-y-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-[760px] space-y-3.5">
          <span className="inline-flex items-center rounded-[6px] bg-[#fff1ee] px-[10px] py-[5px] text-[11.5px] font-semibold text-[#ff4632]">
            Efika Creative Studio · Bandung
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-bold leading-[1.1] tracking-[-0.03em] text-[#1c1c1e]">
            Good Journey is By Design — Identitas visual yang membawa bisnis Anda melesat.
          </h1>
        </div>

        <div className="max-w-[440px] space-y-4">
          <p className="text-[15px] leading-[1.55] text-[#57534e]">
            Jelajahi layanan dan karya kami tanpa perlu buat akun. Konsultasi langsung via
            WhatsApp atau ajukan brief singkat dalam 2 menit.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#e53a27]"
            >
              <span>Chat WhatsApp</span>
              <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </a>
            <Link
              href="/konsultasi"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] transition-colors hover:bg-[#f4ece6]"
            >
              <span>Ajukan Brief</span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAskAi}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[16px] border border-[#e4ddd6] bg-white px-[18px] py-[14px] transition-colors focus-within:border-[#ff4632]"
      >
        <div className="flex flex-1 items-center gap-3 min-w-0">
          <span className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#fff1ee] text-[#ff4632]">
            <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.85} />
          </span>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Apa yang kamu butuhkan hari ini?"
              aria-label="Apa yang kamu butuhkan hari ini?"
              className="w-full bg-transparent text-[15px] font-semibold text-[#1c1c1e] placeholder:text-[#1c1c1e] focus:outline-none"
            />
            <p className="truncate text-[12.5px] text-[#8a847d]">
              Contoh: &apos;Butuh desain kemasan kopi&apos; atau &apos;Estimasi paket logo UMKM&apos; · Efika AI 24/7
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#1c1c1e] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2f2f33] cursor-pointer"
        >
          <span>Tanya Efika AI</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </button>
      </form>

      <Link
        href="/portofolio/kopi-senja-roastery"
        className="group block overflow-hidden rounded-[20px] bg-[#1c1c1e]"
      >
        <div className="relative h-[280px] sm:h-[400px] lg:h-[500px] w-full overflow-hidden">
          <img
            src="/images/figma/hero-showreel-kopi-senja.png"
            alt="Showreel 2026 — Kopi Senja Roastery Specialty Coffee"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1c1c1e] px-5 py-3.5">
          <span className="inline-flex items-center gap-2.5 text-[13px] font-semibold text-white">
            <Play className="h-3.5 w-3.5 text-[#ff4632] fill-[#ff4632]" strokeWidth={2} />
            Showreel 2026 · Kopi Senja Roastery &amp; 48+ Karya Studio
          </span>
          <span className="text-[12.5px] font-semibold text-[#ff8528] group-hover:underline">
            Buka Studi Kasus
          </span>
        </div>
      </Link>
    </section>
  );
}
