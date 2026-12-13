import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { SEED_SERVICES } from "@/lib/data/seed-catalog";
import { formatRupiah } from "@/lib/utils";

export function ServiceBandSection() {
  return (
    <section className="bg-efika-raisin text-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold tracking-wider uppercase text-efika-orange">
              [ 01 ] Layanan Inti Efika Creative
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Tiga pilar desain untuk mendorong pertumbuhan brand Anda.
            </h2>
          </div>
          <Link
            href="/layanan"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Lihat Rincian Paket
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="divide-y divide-white/10">
          {SEED_SERVICES.map((service) => (
            <div
              key={service.id}
              className="grid gap-6 py-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-1">
                <span
                  className="text-sm font-bold tabular-nums"
                  style={{ color: service.accentHex }}
                >
                  {service.code}
                </span>
              </div>
              <div className="lg:col-span-4 space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {service.name}
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  {service.description}
                </p>
              </div>
              <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {service.deliverables.map((del) => (
                  <span
                    key={del}
                    className="inline-flex items-center gap-1.5 text-xs text-white/80"
                  >
                    <Check
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: service.accentHex }}
                      strokeWidth={2}
                    />
                    {del}
                  </span>
                ))}
              </div>
              <div className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
                <div className="lg:text-right">
                  <p className="text-[11px] uppercase tracking-wider text-white/50">
                    Mulai dari · ±{service.estimatedDays} hari
                  </p>
                  <p className="text-lg font-bold tabular-nums text-white">
                    {formatRupiah(service.basePrice)}
                  </p>
                </div>
                <Link
                  href={`/konsultasi?layanan=${encodeURIComponent(service.name)}`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-semibold text-efika-ink hover:bg-efika-linen transition-colors"
                >
                  Ajukan Brief
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
