import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPrisma } from "@/lib/db/prisma";
import { getPublicStudioWaPhone } from "@/lib/db/studio-contact";
import { mapArticleRow } from "@/lib/db/workspace-mapper";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prisma = getPrisma();
  const row = prisma
    ? await prisma.article.findFirst({ where: { slug, isPublished: true } })
    : null;
  if (!row) notFound();

  const article = mapArticleRow(row);
  const adminWa = await getPublicStudioWaPhone();
  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya baru membaca artikel "${article.title}" dan ingin berkonsultasi untuk brand kami.`,
    adminWa,
  );

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <article className="mx-auto max-w-[820px] px-5 pt-10 pb-20 sm:px-8 lg:pt-[52px] space-y-6">
        <Link
          href="/artikel"
          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#ff4632] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Kembali ke Daftar Artikel
        </Link>

        <p className="text-[12.5px] font-semibold text-[#ff4632]">
          {article.category} · {article.readMinutes} Menit Baca · {article.publishedAt}
        </p>

        <h1 className="text-3xl sm:text-[40px] font-bold leading-[1.15] tracking-[-0.025em] text-[var(--pub-ink)]">
          {article.title}
        </h1>

        <p className="text-[13px] text-[var(--pub-muted)]">Ditulis oleh {article.authorName}</p>

        <div className="h-[240px] sm:h-[400px] w-full overflow-hidden rounded-[18px] bg-[var(--pub-surface-soft)]">
          <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover" />
        </div>

        <div className="space-y-5 text-[15.5px] leading-[1.75] text-[var(--pub-secondary)]">
          {article.content.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[18px] bg-[#1c1c1e] p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-[18px] font-bold text-white">
              Ingin mendiskusikan arah visual brand Anda?
            </h2>
            <p className="text-[13.5px] text-[#a8a29e]">
              Tim Efika Creative siap membantu merapikan konsep dan identitas visual bisnis Anda.
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#ff4632] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
          >
            <span>Diskusi via WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </a>
        </div>
      </article>
    </div>
  );
}
