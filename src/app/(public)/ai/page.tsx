import type { Metadata } from "next";
import { AiChatWorkspace } from "@/features/chatbot/components/AiChatWorkspace";

export const metadata: Metadata = {
  title: "Efika AI — Konsultan Desain Virtual 24/7",
  description:
    "Tanyakan rekomendasi arah visual, layanan desain, atau alur kerja studio kepada Efika AI kapan saja.",
  alternates: { canonical: "/ai" },
};

export default async function EfikaAiPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-16 sm:px-8 lg:px-[80px] lg:pt-[44px] lg:pb-[64px]">
        <AiChatWorkspace initialQuery={q} />
      </section>
    </div>
  );
}
