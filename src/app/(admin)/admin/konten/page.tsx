"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, FileText, Image as ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PublishContentModal } from "@/features/studio-workspace/components/PublishContentModal";
import { AdminContentList } from "@/features/admin-ops/components/AdminContentList";
import { useDemoState } from "@/lib/data/demo-store";

export default function AdminContentPage() {
  const { state } = useDemoState();
  const [activeTab, setActiveTab] = useState<"portfolio" | "article">("portfolio");
  const [modalMode, setModalMode] = useState<"portfolio" | "article" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            Manajemen Konten Publik
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Portofolio &amp; Artikel Jurnal
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Tambahkan karya portofolio manual atau artikel edukasi baru langsung ke halaman publik website.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setModalMode("article")}>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            Tulis Artikel Baru
          </Button>
          <Button variant="blue" size="sm" onClick={() => setModalMode("portfolio")}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tambah Portofolio Manual
          </Button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      <div className="inline-flex rounded-xl border border-efika-border bg-white p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("portfolio")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "portfolio"
              ? "bg-efika-blue text-white"
              : "text-efika-secondary hover:text-efika-ink"
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Portofolio Publik ({state.portfolios.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("article")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "article"
              ? "bg-efika-blue text-white"
              : "text-efika-secondary hover:text-efika-ink"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Artikel Jurnal ({state.articles.length})
        </button>
      </div>

      <AdminContentList
        tab={activeTab}
        portfolios={state.portfolios}
        articles={state.articles}
        onNotice={setNotice}
      />

      <PublishContentModal
        open={Boolean(modalMode)}
        mode={modalMode ?? "portfolio"}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
}
