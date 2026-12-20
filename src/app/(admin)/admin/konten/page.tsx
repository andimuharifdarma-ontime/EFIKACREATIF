"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, FileText, Image as ImageIcon, Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PublishContentModal } from "@/features/studio-workspace/components/PublishContentModal";
import { AdminContentList } from "@/features/admin-ops/components/AdminContentList";
import { AdminServiceList } from "@/features/admin-ops/components/AdminServiceList";
import { ServiceFormModal } from "@/features/admin-ops/components/ServiceFormModal";
import { useDemoState } from "@/lib/data/demo-store";
import type { ServiceItem } from "@/lib/domain/types";

export default function AdminContentPage() {
  const { state } = useDemoState();
  const [activeTab, setActiveTab] = useState<"service" | "portfolio" | "article">("service");
  const [contentModalMode, setContentModalMode] = useState<"portfolio" | "article" | null>(null);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            Manajemen Katalog &amp; Konten Publik
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Layanan Desain, Portofolio &amp; Artikel
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Kelola katalog paket layanan (/layanan), karya portofolio manual (/portofolio), dan
            artikel jurnal (/artikel) dari satu tempat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="blue"
            size="sm"
            onClick={() => {
              setEditingService(null);
              setServiceModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tambah Layanan Desain
          </Button>
          <Button variant="outline" size="sm" onClick={() => setContentModalMode("portfolio")}>
            <ImageIcon className="h-4 w-4" strokeWidth={1.75} />
            Tambah Portofolio
          </Button>
          <Button variant="outline" size="sm" onClick={() => setContentModalMode("article")}>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            Tulis Artikel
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

      <div className="inline-flex flex-wrap rounded-xl border border-efika-border bg-white p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("service")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "service"
              ? "bg-efika-blue text-white"
              : "text-efika-secondary hover:text-efika-ink"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Layanan Desain ({state.services.length})
        </button>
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

      {activeTab === "service" ? (
        <AdminServiceList
          services={state.services}
          onEdit={(svc) => {
            setEditingService(svc);
            setServiceModalOpen(true);
          }}
          onNotice={setNotice}
        />
      ) : (
        <AdminContentList
          tab={activeTab}
          portfolios={state.portfolios}
          articles={state.articles}
          onNotice={setNotice}
        />
      )}

      <ServiceFormModal
        open={serviceModalOpen}
        editing={editingService}
        onClose={() => {
          setServiceModalOpen(false);
          setEditingService(null);
        }}
        onSaved={setNotice}
      />

      <PublishContentModal
        open={Boolean(contentModalMode)}
        mode={contentModalMode ?? "portfolio"}
        onClose={() => setContentModalMode(null)}
      />
    </div>
  );
}
