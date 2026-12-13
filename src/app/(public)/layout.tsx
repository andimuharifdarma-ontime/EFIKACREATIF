import type { ReactNode } from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { FloatingAiPill } from "@/features/chatbot/components/FloatingAiPill";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-efika-canvas">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <FloatingAiPill />
    </div>
  );
}
