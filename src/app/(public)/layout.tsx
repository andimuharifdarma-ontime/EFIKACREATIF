import type { ReactNode } from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicThemeProvider } from "@/features/public-site/components/PublicThemeProvider";
import { EfikaJourneyRail } from "@/features/public-site/components/motion/EfikaJourneyRail";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicThemeProvider>
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <EfikaJourneyRail />
    </PublicThemeProvider>
  );
}
