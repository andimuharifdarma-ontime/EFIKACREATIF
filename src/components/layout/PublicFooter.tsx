"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl, formatWhatsAppDisplay } from "@/lib/utils";

const LINKS = [
  { label: "Karya", href: "/portofolio" },
  { label: "Layanan", href: "/layanan" },
  { label: "Jurnal", href: "/artikel" },
  { label: "Efika AI", href: "/ai" },
  { label: "Kontak", href: "/konsultasi" },
];

const STUDIO_EMAIL = "halo@efikacreative.id";

export function PublicFooter() {
  const reduced = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [44, 0]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0, 0.85], reduced ? [1, 1] : [0.3, 1]);

  const [wibTime, setWibTime] = useState("--:--");
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(new Date());
      setWibTime(formatted);
    };
    updateClock();
    const timer = setInterval(updateClock, 15_000);
    return () => clearInterval(timer);
  }, []);

  const adminWa = useStudioWaPhone();
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya ingin mendiskusikan proyek desain bersama tim Efika.",
    adminWa,
  );

  function handleCopyEmail() {
    navigator.clipboard?.writeText(STUDIO_EMAIL);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  }

  return (
    <footer ref={footerRef} className="bg-[#111113] text-[#faf8f5] overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-10 sm:px-8 lg:px-14 lg:pt-20 space-y-14">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group inline-flex items-center gap-2.5 text-2xl sm:text-3xl font-semibold tracking-tight text-white hover:text-[#ff4632] transition-colors cursor-pointer"
            >
              <span>{STUDIO_EMAIL}</span>
              {copiedEmail ? (
                <Check className="h-5 w-5 text-emerald-400" />
              ) : (
                <Copy className="h-4.5 w-4.5 text-white/40 group-hover:text-[#ff4632]" />
              )}
            </button>
            <div className="flex flex-wrap items-center gap-5 text-[13.5px] text-white/55">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors tabular-nums"
              >
                <span>WhatsApp {formatWhatsAppDisplay(adminWa)}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <span className="tabular-nums">Bandung · {wibTime} WIB</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] text-white/70">
            {LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            ))}
            <Link href="/login" className="text-white/45 hover:text-white transition-colors">
              Masuk
            </Link>
          </div>
        </div>

        <div className="space-y-4 overflow-hidden">
          <motion.p
            style={{ y: wordmarkY, opacity: wordmarkOpacity }}
            className="efika-wordmark-fade text-center text-[13vw] sm:text-[11.5vw] lg:text-[138px] font-bold tracking-[-0.045em] leading-[0.86] select-none will-change-transform"
          >
            efika creative
          </motion.p>
          <p className="text-center text-[12px] text-white/35">
            © 2026 Efika Creative Studio · Bandung, Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
}
