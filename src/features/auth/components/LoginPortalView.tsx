"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { FieldGroup, Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface LoginPortalViewProps {
  initialEmail?: string;
  firstLogin?: boolean;
}

export function LoginPortalView({
  initialEmail = "",
  firstLogin = false,
}: LoginPortalViewProps) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState(firstLogin ? "EFK-8492-TMP" : "");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password.trim()) {
      setError("Masukkan email dan kata sandi Anda.");
      return;
    }

    if (password.trim().endsWith("-TMP") || firstLogin) {
      router.push(`/ganti-password?email=${encodeURIComponent(normalized)}`);
      return;
    }

    if (normalized.includes("admin")) {
      router.push("/admin");
    } else if (
      normalized.includes("ihsan") ||
      normalized.includes("raka") ||
      normalized.includes("dina") ||
      normalized.includes("studio")
    ) {
      router.push("/studio");
    } else {
      router.push("/client");
    }
  }

  return (
    <div className="min-h-screen bg-efika-canvas grid lg:grid-cols-12">
      <div className="lg:col-span-5 bg-efika-raisin text-white p-8 sm:p-12 flex flex-col justify-between gap-10">
        <div className="space-y-6">
          <Link href="/">
            <EfikaLogo variant="dark" size="md" />
          </Link>
          <StatusBadge label="Login Terpadu RBAC · 3 Peran" tone="coral" />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Satu pintu masuk untuk Klien, Admin, dan Tim Desain.
          </h1>
          <p className="text-sm text-white/75 leading-relaxed">
            Akun Portal Klien dibuat otomatis setelah DP 50% diverifikasi Admin. Saat login
            pertama menggunakan Password Sementara, Anda langsung diarahkan membuat password
            pribadi baru.
          </p>
        </div>

        <div className="rounded-2xl border border-white/12 bg-white/5 p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-efika-orange">
            Akses Cepat Demo Presentasi (3 Peran)
          </p>
          <div className="grid gap-2">
            <Link
              href="/client"
              className="flex items-center justify-between rounded-xl bg-efika-coral px-4 py-2.5 text-xs font-semibold text-white hover:bg-efika-coral-hover"
            >
              <span>Masuk sebagai Klien (Andi · Kopi Senja)</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
            <Link
              href="/admin"
              className="flex items-center justify-between rounded-xl bg-efika-blue px-4 py-2.5 text-xs font-semibold text-white hover:bg-efika-blue-hover"
            >
              <span>Masuk sebagai Admin (Bagus · Operasional)</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
            <Link
              href="/studio"
              className="flex items-center justify-between rounded-xl bg-efika-orange px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#ea741c]"
            >
              <span>Masuk sebagai Tim Desain (Bang Ihsan · CD)</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-[460px] p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-efika-ink">
              Masuk ke Portal Efika
            </h2>
            <p className="text-sm text-efika-secondary">
              {firstLogin
                ? "Login pertama terdeteksi — masukkan Password Sementara untuk lanjut ke pembuatan password baru."
                : "Gunakan email & kata sandi yang terdaftar di sistem Efika Creative."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup label="Email Terdaftar" htmlFor="login-email" required>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="andi@kopisenja.id"
              />
            </FieldGroup>

            <FieldGroup
              label="Kata Sandi"
              htmlFor="login-password"
              required
              hint="Password sementara berakhiran -TMP otomatis mengarahkan ke D-05 Buat Password Baru."
            >
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FieldGroup>

            {error && (
              <p className="rounded-xl bg-status-danger-soft px-3.5 py-2.5 text-xs font-medium text-status-danger">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between text-xs">
              <Link
                href="/ganti-password?email=siti@nusantaratea.id"
                className="inline-flex items-center gap-1 font-medium text-efika-secondary hover:text-efika-ink"
              >
                <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
                Demo Login Pertama (D-05)
              </Link>
              <Link
                href="/lupa-password"
                className="font-semibold text-efika-coral hover:underline"
              >
                Lupa Kata Sandi?
              </Link>
            </div>

            <Button type="submit" variant="coral" size="md" className="w-full">
              Masuk Portal
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </form>

          <div className="border-t border-efika-border pt-4 flex items-center justify-between text-xs text-efika-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-status-success" strokeWidth={1.75} />
              Dilindungi RBAC &amp; HTTPS
            </span>
            <Link href="/" className="font-semibold text-efika-ink hover:underline">
              ← Website Publik
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
