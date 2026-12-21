"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, Clock, MessageCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl } from "@/lib/utils";

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const identifier = params.get("identifier") || params.get("email") || "";

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [resendNotice, setResendNotice] = useState("");
  const [expirySeconds, setExpirySeconds] = useState(15 * 60);
  const [resendCooldown, setResendCooldown] = useState(60);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const adminWa = useStudioWaPhone();
  const waHelpUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya belum menerima kode OTP reset password untuk email ${identifier || "(belum diisi)"}. Mohon bantu pengecekan akun saya.`,
    adminWa,
  );

  async function handleResendOtp() {
    if (!identifier || resendCooldown > 0 || resending) return;
    setResending(true);
    setError("");
    setResendNotice("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, email: identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim ulang kode OTP.");
        return;
      }
      setExpirySeconds(Number(data.expiresInSeconds) || 900);
      setResendCooldown(Number(data.resendCooldownSeconds) || 60);
      setResendNotice("Permintaan kode OTP baru telah diproses. Periksa Inbox atau folder Spam Anda.");
    } catch {
      setError("Gagal menghubungi server saat mengirim ulang OTP.");
    } finally {
      setResending(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (expirySeconds === 0) {
      setError("Masa berlaku kode OTP sudah habis. Klik 'Kirim Ulang Kode OTP' terlebih dahulu.");
      return;
    }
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

  const isExpired = expirySeconds === 0;

  return (
    <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-[480px] p-7 sm:p-8 space-y-5">
        <div className="space-y-2.5">
          <EfikaLogo variant="light" size="sm" />
          <h1 className="text-2xl font-bold tracking-tight text-efika-ink">
            Verifikasi Kode &amp; Password Baru
          </h1>
          <p className="text-sm text-efika-secondary leading-relaxed">
            Jika email <strong className="text-efika-ink">{identifier || "Anda"}</strong> terdaftar
            dan aktif di Efika Creative, kode OTP 6 digit telah dikirim ke folder{" "}
            <strong>Inbox</strong> atau <strong>Spam</strong>.
          </p>
        </div>

        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            isExpired
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-efika-border bg-efika-linen-soft text-efika-ink"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Clock className={`h-4 w-4 ${isExpired ? "text-red-600" : "text-efika-coral"}`} />
            {isExpired ? "Masa berlaku kode OTP telah habis" : "Sisa masa berlaku kode OTP"}
          </span>
          <span className="font-bold tabular-nums text-sm">
            {formatCountdown(expirySeconds)}
          </span>
        </div>

        {resendNotice && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {resendNotice}
          </p>
        )}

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

          <Button type="submit" variant="coral" className="w-full" disabled={submitting || isExpired}>
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : "Simpan Password Baru & Login"}
          </Button>
        </form>

        <div className="border-t border-efika-border pt-4 space-y-2.5 text-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            disabled={!identifier || resendCooldown > 0 || resending}
            onClick={() => void handleResendOtp()}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
            {resending
              ? "Mengirim Ulang..."
              : resendCooldown > 0
                ? `Kirim Ulang Kode OTP (${resendCooldown} dtk)`
                : "Kirim Ulang Kode OTP"}
          </Button>

          <p className="text-[11.5px] text-efika-muted">
            Tidak menerima email? Pastikan email sudah terdaftar atau{" "}
            <a
              href={waHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline"
            >
              <MessageCircle className="h-3 w-3" />
              hubungi WhatsApp Admin
            </a>
            .
          </p>

          <p className="text-xs text-efika-muted">
            <Link href="/lupa-password" className="hover:underline">
              ← Ganti alamat email
            </Link>
          </p>
        </div>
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
