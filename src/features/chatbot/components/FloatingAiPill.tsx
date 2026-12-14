"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

export function FloatingAiPill() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/ai") return null;

  return (
    <Link
      href="/ai"
      aria-label="Buka Efika AI Assistant 24/7"
      className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-efika-raisin px-5 py-3 text-sm font-semibold text-white shadow-lg border border-white/15 hover:bg-efika-coral transition-colors"
    >
      <Sparkles className="h-4 w-4 text-efika-orange" strokeWidth={2} />
      <span>Tanya Efika AI</span>
    </Link>
  );
}
