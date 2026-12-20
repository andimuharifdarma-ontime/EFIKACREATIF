"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const identifier = params.get("identifier") || params.get("email") || "";

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      setError("Masukkan 6 digit kode verifikasi.");
      return;
    }
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      setError("Password minimal 8 karakter (huruf besar & angka) dan konfirmasi harus sama.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          otp: otp.trim(),
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui kata sandi.");
        setSubmitting(false);
        return;
      }

      router.push(`/login?email=${encodeURIComponent(identifier)}`);
    } catch {
      setError("Gagal menghubungi server.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-[480px] p-7 sm:p-8 space-y-6">
        <div className="space-y-2.5">
          <EfikaLogo variant="light" size="sm" />
          <h1 className="text-2xl font-bold tracking-tight text-efika-ink">
            Verifikasi Kode &amp; Password Baru
          </h1>
          <p className="text-sm text-efika-secondary">
            Masukkan kode OTP 6 digit yang telah dikirim ke email{" "}
            <strong className="text-efika-ink">{identifier || "Anda"}</strong> (cek folder Inbox
            atau Spam).
          </p>
        </div>

        <form onSubmit={handleReset} className="space-y-4">
          <FieldGroup label="Kode Verifikasi (6 Digit)" htmlFor="otp-code" required>
            <Input
              id="otp-code"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="text-center tracking-[0.4em] font-bold tabular-nums text-lg"
            />
          </FieldGroup>

          <FieldGroup label="Password Baru" htmlFor="reset-pw" required>
            <Input
              id="reset-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 karakter, huruf besar & angka"
            />
          </FieldGroup>

          <FieldGroup label="Konfirmasi Password Baru" htmlFor="reset-confirm" required>
            <Input
              id="reset-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
            />
          </FieldGroup>

          {error && (
            <p className="rounded-xl bg-status-danger-soft px-3.5 py-2.5 text-xs font-medium text-status-danger">
              {error}
            </p>
          )}

          <Button type="submit" variant="coral" className="w-full" disabled={submitting}>
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : "Simpan Password Baru & Login"}
          </Button>
        </form>

        <p className="text-center text-xs text-efika-muted">
          <Link href="/lupa-password" className="hover:underline">
            Kirim ulang kode verifikasi
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-efika-canvas" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
