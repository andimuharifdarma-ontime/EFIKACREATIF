import { AiChatWorkspace } from "@/features/chatbot/components/AiChatWorkspace";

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
