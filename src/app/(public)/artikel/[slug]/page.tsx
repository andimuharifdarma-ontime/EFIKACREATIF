import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SEED_ARTICLES } from "@/lib/data/seed-catalog";
import { buildWhatsAppUrl } from "@/lib/utils";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = SEED_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya baru membaca artikel "${article.title}" dan ingin berkonsultasi untuk brand kami.`,
  );

  return (
    <div className="bg-[#faf8f5]">
      <article className="mx-auto max-w-[920px] px-5 pt-10 pb-18 sm:px-8 lg:pt-[48px] space-y-5">
        <Link
          href="/artikel"
          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#ff4632] hover:underline"
        >
          <ArrowLeft className="h-[15px] w-[15px]" strokeWidth={2} />
          Kembali ke Daftar Artikel
        </Link>

        <div>
          <span className="inline-flex rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
            {article.category} · {article.readMinutes} Menit Baca · {article.publishedAt}
          </span>
        </div>

        <h1 className="text-3xl sm:text-[38px] font-bold leading-[1.15] tracking-[-0.02em] text-[#1c1c1e]">
          {article.title}
        </h1>

        <p className="text-[13px] text-[#8a847d]">Ditulis oleh {article.authorName}</p>

        <div className="h-[240px] sm:h-[380px] w-full overflow-hidden rounded-[18px] bg-[#f4ece6]">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="rounded-[16px] border border-[#e4ddd6] bg-white p-6 sm:p-8 space-y-4">
          {article.content.map((paragraph, idx) => (
            <div key={idx} className="space-y-2">
              <h2 className="text-[20px] font-bold text-[#1c1c1e]">
                {idx === 0
                  ? "1. Kesan Pertama Terjadi dalam 3 Detik di Rak Retail"
                  : idx === 1
                    ? "2. Sistem Identitas yang Konsisten Menghemat Biaya Promosi"
                    : "3. Langkah Praktis Memulai Brief Desain"}
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#57534e]">{paragraph}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[16px] bg-[#1c1c1e] p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-[18px] font-bold text-white">
              Siap merapikan identitas kemasan brand Anda?
            </h3>
            <p className="text-[13.5px] text-[#a8a29e]">
              Lihat studi kasus Kopi Senja atau konsultasi gratis via WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/portofolio/kopi-senja-roastery"
              className="inline-flex items-center justify-center rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
            >
              Lihat Studi Kasus
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
            >
              <span>Konsultasi WA</span>
              <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
