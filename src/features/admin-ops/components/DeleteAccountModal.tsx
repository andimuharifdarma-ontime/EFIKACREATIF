"use client";

import { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { UserProfile } from "@/lib/domain/types";

interface DeleteAccountModalProps {
  profile: UserProfile | null;
  onClose: () => void;
  onDeleted: (notice: { type: "ok" | "err"; text: string }) => void;
}

export function DeleteAccountModal({
  profile,
  onClose,
  onDeleted,
}: DeleteAccountModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  if (!profile) return null;

  async function handleConfirmDelete() {
    if (!profile) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/accounts?id=${encodeURIComponent(profile.id)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menghapus akun pengguna.");
        return;
      }
      await refreshWorkspaceState();
      onDeleted({
        type: "ok",
        text: `Akun ${profile.fullName} (${profile.email}) berhasil dihapus permanen.`,
      });
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <ModalBlur
      open={Boolean(profile)}
      onClose={() => {
        setError("");
        onClose();
      }}
      title="Konfirmasi Hapus Akun Permanen"
      subtitle="Tindakan ini tidak dapat dibatalkan."
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setError("");
              onClose();
            }}
          >
            Batal
          </Button>
          <Button
            variant="coral"
            size="sm"
            disabled={deleting}
            onClick={() => void handleConfirmDelete()}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            {deleting ? "Menghapus..." : "Ya, Hapus Akun"}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-efika-ink">
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
          <p className="leading-relaxed">
            Anda akan menghapus permanen akun <strong>{profile.fullName}</strong> (
            <strong>{profile.email}</strong> · {profile.role.replace("_", " ")}). Jika akun masih
            memiliki riwayat proyek/transaksi, sistem akan menyarankan opsi{" "}
            <strong>Nonaktifkan</strong> agar histori proyek tidak rusak.
          </p>
        </div>
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
      </div>
    </ModalBlur>
  );
}
