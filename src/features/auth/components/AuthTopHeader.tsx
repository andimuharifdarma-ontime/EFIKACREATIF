"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl } from "@/lib/utils";

export function AuthTopHeader({ badgeText = "Akses Portal · app.efikacreative.id/login" }: { badgeText?: string }) {
  const adminWa = useStudioWaPhone();
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya butuh bantuan akses / reset password untuk akun Portal Efika Creative. Terima kasih!",
    adminWa,
  );

  return (
    <header className="border-b border-[#e4ddd6] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8 lg:px-[80px]">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/">
            <EfikaLogo variant="light" size="sm" />
          </Link>
          <span className="rounded-[6px] bg-[#f4ece6] px-2.5 py-1 text-[11.5px] font-semibold text-[#1c1c1e]">
            {badgeText}
          </span>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
        >
          <span>Bantuan WA Admin</span>
          <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </a>
      </div>
    </header>
  );
}
