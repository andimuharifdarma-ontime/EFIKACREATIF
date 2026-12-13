import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MessageCircle } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { appEnv } from "@/lib/env";
import { buildWhatsAppUrl } from "@/lib/utils";

export function PublicFooter() {
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya ingin berdiskusi tentang rencana proyek desain untuk brand saya.",
  );

  return (
    <footer className="bg-efika-raisin text-white">
      <div className="mx-auto max-w-[1280px] px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end pb-12 border-b border-white/10">
          <div className="lg:col-span-7 space-y-5">
            <EfikaLogo variant="dark" size="md" />
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] max-w-xl">
              Punya ide brand yang ingin diwujudkan{" "}
              <span className="italic font-semibold text-efika-coral">
                lebih berkarakter?
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/konsultasi"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-efika-ink hover:bg-efika-linen transition-colors"
              >
                Ajukan Brief Proyek
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diskusi langsung via WhatsApp Admin Efika Creative"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-efika-orange text-white hover:bg-efika-coral transition-transform hover:rotate-12"
              >
                <ArrowUpRight className="h-5 w-5" strokeWidth={2} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/12 bg-white/5 p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-white/80">
                  <Clock className="h-3.5 w-3.5 text-efika-orange" strokeWidth={1.75} />
                  Jam Studio · WIB (GMT+7)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D]/25 px-2.5 py-1 text-[11px] font-semibold text-[#86efac]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                  Siap Diskusi
                </span>
              </div>
              <p className="text-sm text-white/75">
                Senin – Sabtu, 09.00 – 18.00 WIB · Efika AI aktif 24/7 untuk rekomendasi portofolio.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-white/80">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-efika-orange transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {appEnv.adminWaDisplay}
                </a>
                <a
                  href="mailto:efikacreativestudio@gmail.com"
                  className="inline-flex items-center gap-1.5 hover:text-efika-orange transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                  efikacreativestudio@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 py-8 sm:grid-cols-3 text-sm text-white/70 border-b border-white/10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Eksplorasi Publik
            </p>
            <div className="flex flex-col gap-1.5">
              <Link href="/layanan" className="hover:text-white transition-colors">Katalog Layanan & Paket</Link>
              <Link href="/portofolio" className="hover:text-white transition-colors">Portofolio Pilihan</Link>
              <Link href="/artikel" className="hover:text-white transition-colors">Artikel Edukasi Desain</Link>
              <Link href="/ai" className="hover:text-white transition-colors">Efika AI Assistant 24/7</Link>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Alur Pemesanan
            </p>
            <div className="flex flex-col gap-1.5">
              <Link href="/konsultasi" className="hover:text-white transition-colors">Form Pengajuan Brief</Link>
              <Link href="/deal/QT-2026-041" className="hover:text-white transition-colors">Demo Tautan Khusus SOP & DP</Link>
              <Link href="/login" className="hover:text-white transition-colors">Masuk Portal (Klien / Tim / Admin)</Link>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Filosofi Brand
            </p>
            <p className="leading-relaxed text-white/75">
              &ldquo;Good Journey is By Design.&rdquo; Setiap proyek dilengkapi persetujuan SOP, opsi NDA, dan pelacakan progres transparan.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <p className="text-4xl sm:text-6xl font-extrabold tracking-tighter lowercase text-white/95 leading-none select-none">
            efika creative
          </p>
          <p className="text-xs text-white/50">
            © 2026 Efika Creative Studio. Bebas login untuk eksplorasi publik.
          </p>
        </div>
      </div>
    </footer>
  );
}
