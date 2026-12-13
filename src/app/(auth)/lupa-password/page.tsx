"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function LupaPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const waHelpUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya butuh bantuan reset password untuk akun Portal Klien (${email || "lupa email terdaftar"}). Terima kasih!`,
  );

  function handleSendReset(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Masukkan alamat email terdaftar yang valid.");
      return;
    }
    router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
  }

  return (
    <div className="min-h-screen bg-efika-canvas flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-[480px] p-7 sm:p-8 space-y-6">
        <div className="space-y-3">
          <EfikaLogo variant="light" size="sm" />
          <StatusBadge label="Reset Mandiri Gratis · D-06" tone="blue" />
          <h1 className="text-2xl font-bold tracking-tight text-efika-ink">
            Lupa Kata Sandi?
          </h1>
          <p className="text-sm text-efika-secondary leading-relaxed">
            Kami akan mengirimkan kode 6-digit &amp; tautan reset langsung ke email Anda (gratis
            via Supabase Auth SMTP). Jika lupa email, Anda bisa minta bantuan Admin lewat WA.
          </p>
        </div>

        <form onSubmit={handleSendReset} className="space-y-4">
          <FieldGroup label="Email Terdaftar" htmlFor="forgot-email" required error={error}>
            <Input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="andi@kopisenja.id"
            />
          </FieldGroup>
          <Button type="submit" variant="coral" className="w-full">
            <Mail className="h-4 w-4" strokeWidth={1.75} />
            Kirim Kode 6-Digit ke Email
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </form>

        <div className="border-t border-efika-border pt-5 space-y-3">
          <p className="text-xs font-medium text-efika-secondary">
            Lupa email atau kesulitan membuka kotak masuk?
          </p>
          <a
            href={waHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-efika-border bg-white px-4 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft"
          >
            <MessageCircle className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
            Minta Bantuan Reset via WhatsApp Admin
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
