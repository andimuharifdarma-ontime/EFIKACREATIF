"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { useStudioWaPhone } from "@/lib/hooks/useStudioWaPhone";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function LupaPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const adminWa = useStudioWaPhone();
  const waHelpUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya butuh bantuan reset kata sandi untuk akun portal (${email || "lupa email terdaftar"}). Terima kasih!`,
    adminWa,
  );

  async function handleSendReset(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned.includes("@") || cleaned.length < 5) {
      setError("Masukkan alamat email terdaftar yang valid.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: cleaned, email: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim kode OTP ke email.");
        setSubmitting(false);
        return;
      }

      const nextUrl = new URLSearchParams({
        identifier: cleaned,
        ...(data.devOtpPreview ? { hint: data.devOtpPreview } : {}),
      });
      router.push(`/reset-password?${nextUrl.toString()}`);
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
            Lupa Kata Sandi?
          </h1>
          <p className="text-sm text-efika-secondary leading-relaxed">
            Masukkan alamat email yang terdaftar. Sistem akan mengirim kode OTP 6 digit langsung ke
            inbox email Anda (berlaku 15 menit).
          </p>
        </div>

        <form onSubmit={handleSendReset} className="space-y-4">
          <FieldGroup
            label="Email Terdaftar"
            htmlFor="forgot-email"
            required
            error={error}
          >
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@perusahaan.id"
              required
            />
          </FieldGroup>

          <Button type="submit" variant="coral" className="w-full" disabled={submitting}>
            <Mail className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Mengirim Kode OTP..." : "Kirim Kode OTP ke Email"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </form>

        <div className="border-t border-efika-border pt-5 space-y-3">
          <p className="text-xs font-medium text-efika-secondary">
            Lupa email terdaftar atau butuh bantuan cepat?
          </p>
          <a
            href={waHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            <MessageCircle className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
            Bantuan Reset via WhatsApp Admin
          </a>
          <p className="text-center text-xs text-efika-muted">
            <Link href="/login" className="hover:underline">
              ← Kembali ke Login
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
