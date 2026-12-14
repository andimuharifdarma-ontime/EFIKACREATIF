"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function LupaPasswordPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const waHelpUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya butuh bantuan reset kata sandi untuk akun portal (${identifier || "lupa email terdaftar"}). Terima kasih!`,
  );

  async function handleSendReset(e: React.FormEvent) {
    e.preventDefault();
    if (identifier.trim().length < 4) {
      setError("Masukkan email atau nomor WhatsApp terdaftar.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), channel }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses permintaan reset.");
        setSubmitting(false);
        return;
      }

      const nextUrl = new URLSearchParams({
        identifier: identifier.trim(),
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
            Masukkan email atau nomor WhatsApp terdaftar untuk menerima kode verifikasi 6 digit.
          </p>
        </div>

        <form onSubmit={handleSendReset} className="space-y-4">
          <FieldGroup
            label="Email atau Nomor WhatsApp Terdaftar"
            htmlFor="forgot-ident"
            required
            error={error}
          >
            <Input
              id="forgot-ident"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="nama@perusahaan.id atau 0812..."
            />
          </FieldGroup>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "whatsapp", label: "OTP WhatsApp" },
                { id: "email", label: "Kode via Email" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChannel(opt.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  channel === opt.id
                    ? "border-efika-coral bg-efika-coral-soft text-efika-coral"
                    : "border-efika-border bg-white text-efika-secondary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button type="submit" variant="coral" className="w-full" disabled={submitting}>
            <KeyRound className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Mengirim Kode..." : "Kirim Kode Verifikasi 6-Digit"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </form>

        <div className="border-t border-efika-border pt-5 space-y-3">
          <p className="text-xs font-medium text-efika-secondary">
            Lupa email atau kesulitan menerima kode?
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
