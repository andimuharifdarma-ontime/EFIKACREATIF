import type { Metadata } from "next";
import { AiChatWorkspace } from "@/features/chatbot/components/AiChatWorkspace";

export const metadata: Metadata = {
  title: "Efika AI Assistant 24/7",
  description:
    "Konsultasi kebutuhan desain visual 24/7 bersama Efika AI yang terhubung dengan rekomendasi portofolio dan eskalasi WhatsApp Admin.",
};

export default async function AiAssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1.5">
        <span className="text-xs font-semibold tracking-wider uppercase text-efika-coral">
          Konsultasi Interaktif 24/7 · FR-08
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-efika-ink">
          Efika AI Assistant
        </h1>
      </div>

      <AiChatWorkspace initialQuery={q} />
    </div>
  );
}
