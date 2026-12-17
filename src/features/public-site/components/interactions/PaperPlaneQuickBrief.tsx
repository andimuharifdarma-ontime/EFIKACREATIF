"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

export function PaperPlaneQuickBrief() {
  const reduced = useReducedMotion();
  const [brandName, setBrandName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<"idle" | "flying" | "sent">("idle");
  const [leadCode, setLeadCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!brandName.trim() || !contact.trim() || message.trim().length < 5) {
      setError("Lengkapi nama brand, kontak (WhatsApp/Email), dan pesan singkat minimal 5 karakter.");
      return;
    }

    setError("");
    setPhase("flying");

    const isEmail = contact.includes("@");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          picName: brandName.trim(),
          brandName: brandName.trim(),
          email: isEmail ? contact.trim() : `wa-${Date.now()}@brief.efikacreative.id`,
          phoneWa: isEmail ? "+62-via-email" : contact.trim(),
          serviceCategory: "Konsultasi Umum",
          targetDuration: "Ajukan Diskusi / Meeting",
          budgetRange: "Diskusi saat konsultasi",
          briefSummary: message.trim(),
          source: "web_form",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pesan singkat.");
        setPhase("idle");
        return;
      }

      window.setTimeout(
        () => {
          setLeadCode(data.lead?.code ?? "LD-NEW");
          setPhase("sent");
        },
        reduced ? 50 : 420,
      );
    } catch {
      setError("Koneksi ke server terputus. Anda bisa lanjut langsung via WhatsApp.");
      setPhase("idle");
    }
  }

  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya dari ${brandName || "calon klien"} (${leadCode ?? "Brief Singkat"}): ${message || "Ingin berdiskusi kebutuhan desain visual."}`,
  );

  return (
    <section
      aria-labelledby="quick-brief-heading"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24"
    >
      <div className="relative overflow-hidden rounded-[26px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
              [ 06 ] Mulai dari Satu Titik
            </p>
            <h2
              id="quick-brief-heading"
              className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--pub-ink)]"
            >
              Tidak perlu brief yang{" "}
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                sempurna.
              </span>
            </h2>
            <p className="text-[14.5px] leading-[1.65] text-[var(--pub-secondary)]">
              Belum perlu brief panjang. Tulis saja apa yang sedang Anda bangun — tim Efika
              Creative akan merespons langsung atau Anda bisa lanjutkan via WhatsApp.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-[13px] font-semibold">
              <Link href="/konsultasi" className="text-[#ff4632] hover:underline">
                Isi Form Brief Lengkap →
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
              >
                <span>Chat WhatsApp Langsung</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 relative">
            <AnimatePresence mode="wait">
              {phase === "sent" ? (
                <motion.div
                  key="sent-receipt"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                  className="rounded-[20px] border border-emerald-500/25 bg-[var(--pub-bg)] p-6 sm:p-8 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                      <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-emerald-700">
                        Terkirim ke Studio · {leadCode}
                      </p>
                      <h3 className="text-[19px] font-bold text-[var(--pub-ink)]">
                        Catatan untuk {brandName} sudah kami terima.
                      </h3>
                    </div>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[var(--pub-secondary)]">
                    Tim Efika Creative akan segera meninjau catatan Anda. Ingin respons lebih cepat?
                    Lanjutkan langsung percakapan lewat WhatsApp studio.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white transition-transform duration-150 active:scale-[0.97] hover:bg-[#e53a27]"
                    >
                      <span>Lanjut via WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandName("");
                        setContact("");
                        setMessage("");
                        setLeadCode(null);
                        setPhase("idle");
                      }}
                      className="inline-flex h-10 items-center rounded-full border border-[var(--pub-border-strong)] px-4 text-[13px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] cursor-pointer"
                    >
                      Kirim Catatan Lain
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="composer"
                  onSubmit={handleSubmit}
                  animate={
                    phase === "flying" && !reduced
                      ? { scale: 0.92, y: -14, rotate: -2, opacity: 0.35 }
                      : { scale: 1, y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
                  className="rounded-[20px] border border-[var(--pub-border)] bg-[var(--pub-bg)] p-5 sm:p-6 space-y-3.5"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Nama Anda / Brand"
                      aria-label="Nama Anda atau Brand"
                      required
                      className="w-full rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-3.5 py-2.5 text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:border-[#ff4632] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="No. WhatsApp atau Email aktif"
                      aria-label="Nomor WhatsApp atau Email aktif"
                      required
                      className="w-full rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-3.5 py-2.5 text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:border-[#ff4632] focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Contoh: Kami sedang menyiapkan rebranding kemasan kopi 250g dan ingin diskusi arah visualnya..."
                    aria-label="Ceritakan singkat kebutuhan proyek Anda"
                    required
                    className="w-full rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-3.5 py-2.5 text-[13.5px] text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:border-[#ff4632] focus:outline-none"
                  />

                  {error && <p className="text-[12px] font-semibold text-red-600">{error}</p>}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-[12px] text-[var(--pub-muted)]">
                      Langsung masuk ke tim studio · tanpa perlu daftar akun
                    </span>
                    <button
                      type="submit"
                      disabled={phase === "flying"}
                      className="relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white transition-transform duration-150 active:scale-[0.97] hover:bg-[#e53a27] disabled:opacity-70 cursor-pointer"
                    >
                      <span>{phase === "flying" ? "Mengirim..." : "Kirim ke Studio"}</span>
                      <motion.span
                        animate={
                          phase === "flying" && !reduced
                            ? { x: 26, y: -18, rotate: -18, opacity: 0 }
                            : { x: 0, y: 0, rotate: 0, opacity: 1 }
                        }
                        transition={{ duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
                      >
                        <Send className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </motion.span>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
