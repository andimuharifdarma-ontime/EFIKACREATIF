"use client";

import { useState } from "react";
import { KeyRound, ShieldCheck, Trash2, UserCheck, UserPlus, UserX } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CreateStaffModal } from "@/features/admin-ops/components/CreateStaffModal";
import { DeleteAccountModal } from "@/features/admin-ops/components/DeleteAccountModal";
import { ResetPasswordModal } from "@/features/admin-ops/components/ResetPasswordModal";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import type { UserProfile } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const ROLE_TABS = [
  { id: "all", label: "Semua Akun" },
  { id: "client", label: "Klien Auto-DP" },
  { id: "studio", label: "Tim Desain & CD" },
  { id: "admin", label: "Admin" },
] as const;

export default function AdminAccountsPage() {
  const { state } = useDemoState();
  const [tab, setTab] = useState<(typeof ROLE_TABS)[number]["id"]>("all");
  const [targetUser, setTargetUser] = useState<UserProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [createStaffOpen, setCreateStaffOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleToggleActive(user: UserProfile) {
    setTogglingId(user.id);
    setStatusNotice(null);
    try {
      const nextActive = !user.isActive;
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_active", userId: user.id, isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusNotice({ type: "err", text: data.error || "Gagal memperbarui status akun." });
      } else {
        await refreshWorkspaceState();
        setStatusNotice({
          type: "ok",
          text: `Akun ${user.fullName} berhasil ${nextActive ? "diaktifkan kembali" : "dinonaktifkan"}.`,
        });
      }
    } catch {
      setStatusNotice({ type: "err", text: "Gagal menghubungi server." });
    } finally {
      setTogglingId(null);
    }
  }

  const filtered = state.profiles.filter((u) => {
    if (tab === "all") return true;
    if (tab === "studio") return u.role === "designer" || u.role === "creative_director";
    return u.role === tab;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            Kelola Akun &amp; Bantuan Reset Password
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Manajemen Akun Pengguna
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Akun klien terbuat otomatis pasca-verifikasi DP 50%. Gunakan tombol{" "}
            <strong>Reset Password</strong> bila pengguna membutuhkan bantuan akses.
          </p>
        </div>

        <Button variant="blue" size="sm" onClick={() => setCreateStaffOpen(true)}>
          <UserPlus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Staff Internal
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {ROLE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors cursor-pointer",
              tab === t.id
                ? "border-efika-blue bg-efika-blue text-white"
                : "border-efika-border bg-white text-efika-secondary hover:text-efika-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusNotice && (
        <div
          role="status"
          className={cn(
            "rounded-2xl border px-4 py-3 text-xs font-medium",
            statusNotice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          {statusNotice.text}
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((user) => (
          <Card key={user.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar
                name={user.fullName}
                tone={
                  user.role === "admin"
                    ? "blue"
                    : user.role === "client"
                      ? "coral"
                      : "orange"
                }
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-efika-ink">{user.fullName}</p>
                  <StatusBadge
                    label={user.accountStatusLabel}
                    tone={!user.isActive ? "danger" : user.mustChangePassword ? "warning" : "success"}
                  />
                </div>
                <p className="text-xs text-efika-secondary">
                  {user.email} · {user.phoneWa} ·{" "}
                  <strong className="uppercase">{user.role.replace("_", " ")}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user.id !== state.me?.id && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={togglingId === user.id}
                  onClick={() => handleToggleActive(user)}
                >
                  {user.isActive ? (
                    <>
                      <UserX className="h-3.5 w-3.5 text-red-600" strokeWidth={1.75} />
                      {togglingId === user.id ? "Memproses..." : "Nonaktifkan"}
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.75} />
                      {togglingId === user.id ? "Memproses..." : "Aktifkan"}
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setTargetUser(user)}>
                <KeyRound className="h-3.5 w-3.5 text-efika-blue" strokeWidth={1.75} />
                Reset Password
              </Button>
              {user.id !== state.me?.id && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(user)}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Hapus
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card tone="warm" className="flex items-start gap-3 text-xs text-efika-secondary">
        <ShieldCheck className="h-4 w-4 text-status-success shrink-0 mt-0.5" strokeWidth={1.75} />
        <p>
          <strong>Prinsip Zero-Knowledge Password:</strong> Saat Admin menerbitkan Password
          Sementara, pengguna wajib langsung membuat kata sandi pribadi baru pada login pertama.
        </p>
      </Card>

      <ResetPasswordModal profile={targetUser} onClose={() => setTargetUser(null)} />
      <DeleteAccountModal
        profile={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={setStatusNotice}
      />
      <CreateStaffModal open={createStaffOpen} onClose={() => setCreateStaffOpen(false)} />
    </div>
  );
}
