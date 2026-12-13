import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SEED_SERVICES } from "@/lib/data/seed-catalog";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Katalog Layanan & Paket Desain",
  description:
    "Daftar layanan resmi Efika Creative: Visual Brand Identity, Graphic Design & Kemasan, serta 2D Animation lengkap dengan estimasi waktu dan tarif acuan.",
};

export default function LayananPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
          Katalog Layanan · Transparan &amp; Terukur
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-efika-ink">
          Paket layanan desain untuk setiap tahap pertumbuhan bisnis.
        </h1>
        <p className="text-base text-efika-secondary leading-relaxed">
          Tarif di bawah merupakan acuan dasar. Setiap proyek dapat disesuaikan melalui diskusi
          WhatsApp atau Form Brief Mandiri sebelum Quotation PDF diterbitkan.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {SEED_SERVICES.map((svc) => {
          const waUrl = buildWhatsAppUrl(
            `Halo Admin Efika Creative, saya tertarik dengan layanan ${svc.name} (acuan mulai ${formatRupiah(svc.basePrice)}). Boleh konsultasi detail paketnya?`,
          );
          return (
            <Card key={svc.id} className="flex flex-col justify-between gap-6 p-7">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{ backgroundColor: `${svc.accentHex}16`, color: svc.accentHex }}
                  >
                    Layanan {svc.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-efika-muted">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ±{svc.estimatedDays} hari kerja
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-efika-ink">
                    {svc.name}
                  </h2>
                  <p className="mt-2 text-sm text-efika-secondary leading-relaxed">
                    {svc.description}
                  </p>
                </div>

                <div className="rounded-2xl bg-efika-canvas p-4 border border-efika-border">
                  <p className="text-xs text-efika-muted">Tarif acuan mulai dari</p>
                  <p className="text-2xl font-extrabold tabular-nums text-efika-ink">
                    {formatRupiah(svc.basePrice)}
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-efika-ink">
                  {svc.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: svc.accentHex }}
                        strokeWidth={2}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-efika-border">
                <Link
                  href={`/konsultasi?layanan=${encodeURIComponent(svc.name)}`}
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-efika-coral text-sm font-semibold text-white hover:bg-efika-coral-hover transition-colors"
                >
                  Ajukan Brief Layanan Ini
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-efika-border bg-white text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
                  Diskusi via WhatsApp
                </a>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
