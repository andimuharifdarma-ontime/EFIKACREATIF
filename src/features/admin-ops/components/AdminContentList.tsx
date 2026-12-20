"use client";

import { useState } from "react";
import { ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { ArticleItem, PortfolioItem } from "@/lib/domain/types";

interface AdminContentListProps {
  tab: "portfolio" | "article";
  portfolios: PortfolioItem[];
  articles: ArticleItem[];
  onNotice: (msg: string) => void;
}

export function AdminContentList({
  tab,
  portfolios,
  articles,
  onNotice,
}: AdminContentListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: "portfolio" | "article";
    id: string;
    title: string;
  } | null>(null);

  async function handleToggle(kind: "portfolio" | "article", id: string, nextVal: boolean) {
    setBusyId(id);
    try {
      const res = await fetch("/api/studio/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, isPublished: nextVal }),
      });
      if (!res.ok) {
        onNotice("Gagal mengubah status publikasi konten.");
        return;
      }
      await refreshWorkspaceState();
      onNotice(nextVal ? "Konten ditayangkan di halaman publik." : "Konten disembunyikan dari publik.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      const res = await fetch(
        `/api/studio/content?kind=${confirmDelete.kind}&id=${encodeURIComponent(confirmDelete.id)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        onNotice("Gagal menghapus konten.");
        return;
      }
      await refreshWorkspaceState();
      onNotice(`"${confirmDelete.title}" berhasil dihapus.`);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {tab === "portfolio" ? (
        portfolios.length === 0 ? (
          <EmptyState
            icon={<Eye className="h-6 w-6" />}
            title="Belum ada karya portofolio"
            description="Klik 'Tambah Portofolio Manual' di kanan atas untuk menayangkan karya di halaman /portofolio."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {portfolios.map((item) => (
              <Card key={item.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="flex gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-20 w-24 shrink-0 rounded-xl border border-efika-border object-cover bg-efika-canvas"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge
                        label={item.isPublished ? "Tayang Publik" : "Disembunyikan"}
                        tone={item.isPublished ? "success" : "neutral"}
                      />
                      <span className="text-[11px] font-semibold text-efika-muted">
                        {item.serviceCategory}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-efika-ink line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-efika-secondary line-clamp-2">
                      {item.clientBrand} · {item.industry} · {item.year}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-efika-border pt-3">
                  <a
                    href={`/portofolio/${item.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-efika-blue hover:underline"
                  >
                    Lihat Publik <ExternalLink className="h-3 w-3" />
                  </a>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => void handleToggle("portfolio", item.id, !item.isPublished)}
                    >
                      {item.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {item.isPublished ? "Sembunyikan" : "Tayangkan"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() =>
                        setConfirmDelete({ kind: "portfolio", id: item.id, title: item.title })
                      }
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : articles.length === 0 ? (
        <EmptyState
          icon={<Eye className="h-6 w-6" />}
          title="Belum ada artikel jurnal"
          description="Klik 'Tulis Artikel Baru' di kanan atas untuk menerbitkan artikel di halaman /artikel."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {articles.map((art) => (
            <Card key={art.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="flex gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={art.imageUrl}
                  alt={art.title}
                  className="h-20 w-24 shrink-0 rounded-xl border border-efika-border object-cover bg-efika-canvas"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge label={art.category} tone="blue" showDot={false} />
                    <span className="text-[11px] text-efika-muted">{art.publishedAt}</span>
                  </div>
                  <h3 className="text-sm font-bold text-efika-ink line-clamp-1">{art.title}</h3>
                  <p className="text-xs text-efika-secondary line-clamp-2">{art.excerpt}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-efika-border pt-3">
                <a
                  href={`/artikel/${art.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-efika-blue hover:underline"
                >
                  Baca di Publik <ExternalLink className="h-3 w-3" />
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === art.id}
                  onClick={() =>
                    setConfirmDelete({ kind: "article", id: art.id, title: art.title })
                  }
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ModalBlur
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Konfirmasi Hapus Konten"
        subtitle="Konten yang dihapus akan hilang dari halaman publik website Efika Creative."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Batal
            </Button>
            <Button
              variant="coral"
              size="sm"
              disabled={Boolean(busyId)}
              onClick={() => void handleConfirmDelete()}
            >
              Ya, Hapus Permanen
            </Button>
          </>
        }
      >
        <p className="text-sm text-efika-ink">
          Yakin ingin menghapus{" "}
          <strong>{confirmDelete?.title}</strong>?
        </p>
      </ModalBlur>
    </>
  );
}
