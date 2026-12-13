"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";

function ForceChangePasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "andi@kopisenja.id";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const hasMinLen = newPassword.length >= 8;
  const hasMixCase = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const matches = newPassword.length > 0 && newPassword === confirmPassword;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!hasMinLen || !hasMixCase || !hasNumber) {
      setError("Password baru harus memenuhi seluruh kriteria keamanan di bawah.");
      return;
    }
    if (!matches) {
      setError("Konfirmasi password belum sama dengan password baru.");
      return;
    }
    router.push("/client");
  }

  return (
    <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-[480px] p-7 sm:p-8 space-y-6">
        <div className="space-y-3">
          <EfikaLogo variant="light" size="sm" />
          <StatusBadge label="Wajib Login Pertama · D-05" tone="coral" />
          <h1 className="text-2xl font-bold tracking-tight text-efika-ink">
            Buat Password Pribadi Baru
          </h1>
          <p className="text-sm text-efika-secondary leading-relaxed">
            Akun <strong className="text-efika-ink">{email}</strong> masih memakai Password
            Sementara. Buat password pribadi Anda sendiri sebelum masuk ke Portal Klien.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <FieldGroup label="Password Baru" htmlFor="new-pw" required>
            <Input
              id="new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
            />
          </FieldGroup>

          <FieldGroup label="Konfirmasi Password Baru" htmlFor="confirm-pw" required>
            <Input
              id="confirm-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
            />
          </FieldGroup>

          <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 space-y-1.5 text-xs">
            {[
              { ok: hasMinLen, text: "Minimal 8 karakter" },
              { ok: hasMixCase, text: "Kombinasi huruf besar dan huruf kecil" },
              { ok: hasNumber, text: "Mengandung minimal 1 angka" },
              { ok: matches, text: "Konfirmasi password cocok" },
            ].map((rule) => (
              <p
                key={rule.text}
                className={rule.ok ? "flex items-center gap-1.5 font-semibold text-status-success" : "flex items-center gap-1.5 text-efika-muted"}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {rule.text}
              </p>
            ))}
          </div>

          {error && (
            <p className="rounded-xl bg-status-danger-soft px-3.5 py-2.5 text-xs font-medium text-status-danger">
              {error}
            </p>
          )}

          <Button type="submit" variant="coral" className="w-full">
            <Lock className="h-4 w-4" strokeWidth={1.75} />
            Simpan Password &amp; Masuk Portal Klien
          </Button>
        </form>

        <div className="text-center text-xs text-efika-muted">
          <Link href="/login" className="hover:underline">
            Kembali ke halaman Login
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function GantiPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-efika-canvas" />}>
      <ForceChangePasswordInner />
    </Suspense>
  );
}
