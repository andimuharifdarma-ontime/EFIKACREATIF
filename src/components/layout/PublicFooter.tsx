import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { buildWhatsAppUrl } from "@/lib/utils";

export function PublicFooter() {
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya tertarik dengan layanan desain visual di website Efika Creative. Boleh konsultasi sebentar?",
  );

  return (
    <footer className="bg-[#1c1c1e] text-white">
      <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-12 sm:px-8 lg:px-[80px] lg:pt-[60px] lg:pb-[52px] space-y-9">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start">
          <div className="max-w-[460px] space-y-2.5">
            <Link href="/" className="inline-block">
              <EfikaLogo variant="dark" size="md" />
            </Link>
            <p className="text-[14px] leading-[1.55] text-[#a8a29e]">
              Good Journey is By Design. Studio desain visual, identitas merek, dan animasi 2D
              untuk bisnis bertumbuh.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 sm:gap-14">
            <div className="flex flex-col gap-2">
              <p className="text-[12px] font-semibold text-[#a8a29e]">Navigasi</p>
              <Link href="/layanan" className="text-[13.5px] text-white hover:text-[#ff4632] transition-colors">
                Layanan
              </Link>
              <Link href="/portofolio" className="text-[13.5px] text-white hover:text-[#ff4632] transition-colors">
                Portofolio
              </Link>
              <Link href="/artikel" className="text-[13.5px] text-white hover:text-[#ff4632] transition-colors">
                Artikel SEO
              </Link>
              <Link href="/login" className="text-[13.5px] text-white hover:text-[#ff4632] transition-colors">
                Portal Login
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[12px] font-semibold text-[#a8a29e]">Studio Hours (WIB)</p>
              <p className="text-[13.5px] text-white">Senin - Jumat · 09.00 - 18.00</p>
              <p className="text-[13px] text-[#a8a29e]">Bandung, Indonesia · @efika.creative</p>
              <div className="pt-1">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#e53a27]"
                >
                  <span>Chat WhatsApp Admin</span>
                  <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px w-full bg-[#2e2e32]" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-4xl sm:text-5xl lg:text-[68px] font-bold tracking-[-0.03em] leading-none text-[#2d2d31] select-none">
            efika creative
          </p>
          <p className="text-[12px] text-[#78716c]">
            2026 Efika Creative Studio. Bebas login untuk eksplorasi publik.
          </p>
        </div>
      </div>
    </footer>
  );
}
