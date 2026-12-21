"use client";

import { useState } from "react";
import { Copy, KeyRound, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { UserProfile } from "@/lib/domain/types";
import { buildTempPasswordWaMessage, buildWhatsAppUrl } from "@/lib/utils";

interface ResetPasswordModalProps {
  profile: UserProfile | null;
  onClose: () => void;
}

export function ResetPasswordModal({ profile, onClose }: ResetPasswordModalProps) {
  const [issuedPassword, setIssuedPassword] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  if (!profile) return null;

  async function handleIssue() {
    if (!profile) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_password", userId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menerbitkan password sementara.");
        setSubmitting(false);
        return;
      }

      setIssuedPassword(data.tempPassword);
      await refreshWorkspaceState();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  const waUrl = issuedPassword
    ? buildWhatsAppUrl(
        buildTempPasswordWaMessage({
          clientName: profile.fullName,
          email: profile.email,
          tempPassword: issuedPassword,
        }),
        profile.phoneWa,
      )
    : "#";

  return (
    <ModalBlur
      open={Boolean(profile)}
      onClose={() => {
        setIssuedPassword(null);
        setError("");
        onClose();
      }}
      badge={<StatusBadge label="Bantuan Reset Password Admin" tone="blue" />}
      title={`Reset Password Sementara — ${profile.fullName}`}
      subtitle="Saat pengguna masuk dengan password sementara ini, sistem mewajibkan pembuatan kata sandi pribadi baru."
      footer={
        issuedPassword ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(issuedPassword);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              {copied ? "Tersalin" : "Salin Password"}
            </Button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#15803D] px-4 text-xs font-semibold text-white hover:bg-[#166534]"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              Kirim Akses via WhatsApp
            </a>
          </div>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button variant="blue" size="sm" disabled={submitting} onClick={() => void handleIssue()}>
              <KeyRound className="h-4 w-4" strokeWidth={1.75} />
              {submitting ? "Menerbitkan..." : "Terbitkan Password Sementara (1× Pakai)"}
            </Button>
          </>
        )
      }
    >
      {issuedPassword ? (
        <div className="rounded-2xl border border-efika-border bg-efika-canvas p-5 space-y-2 text-center">
          <p className="text-xs font-semibold text-efika-muted">
            Password Sementara untuk {profile.email}
          </p>
          <p className="text-2xl font-extrabold tracking-wider tabular-nums text-efika-blue">
            {issuedPassword}
          </p>
          <p className="text-xs text-efika-secondary">
            Pengguna wajib mengganti kata sandi saat login pertama kali.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 text-xs text-efika-secondary space-y-1.5">
            <p>
              <strong>Nama:</strong> {profile.fullName} ({profile.companyName ?? "Efika Internal"})
            </p>
            <p>
              <strong>Email Login:</strong> {profile.email}
            </p>
            <p>
              <strong>WhatsApp:</strong> {profile.phoneWa}
            </p>
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
      )}
    </ModalBlur>
  );
}
