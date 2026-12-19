"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { AuthTopHeader } from "./AuthTopHeader";

export function LoginPortalView({
  initialEmail,
  firstLogin,
}: {
  initialEmail?: string;
  firstLogin?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Email atau kata sandi tidak sesuai.");
        setLoading(false);
        return;
      }
      if (firstLogin || data.user?.mustChangePassword) {
        router.push(`/ganti-password?email=${encodeURIComponent(email)}`);
        return;
      }
      router.push(data.redirectTo || "/client");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server autentikasi.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col">
      <AuthTopHeader />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-5 py-12 sm:px-8 lg:px-[80px]">
        <div className="grid w-full max-w-[1040px] grid-cols-1 gap-9 lg:grid-cols-2 lg:items-center">
          <div className="rounded-[20px] bg-[#1c1c1e] p-8 sm:p-10 text-white space-y-5">
            <EfikaLogo variant="dark" size="sm" />
            <h1 className="text-2xl sm:text-[32px] font-bold leading-[1.15] tracking-[-0.02em]">
              Masuk ke Ruang Kerja Efika Creative.
            </h1>
            <p className="text-[14px] leading-[1.6] text-[#a8a29e]">
              Portal terpadu untuk Klien, Admin Operasional, dan Tim Desain. Sistem akan
              mengarahkan Anda otomatis sesuai peran akun yang terdaftar.
            </p>
            <div className="rounded-[12px] border border-white/10 bg-[#27272a] p-4 space-y-1.5">
              <p className="text-[13px] font-semibold text-[#ff8528]">
                Akses Klien Aktif Otomatis Pasca-DP
              </p>
              <p className="text-[12.5px] leading-[1.5] text-[#a8a29e]">
                Gunakan email terdaftar dan Password Sementara dari kuitansi DP 50%. Pada login
                pertama, Anda akan diminta membuat kata sandi pribadi baru.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[20px] border border-[#e4ddd6] bg-white p-8 sm:p-10 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-[24px] font-bold text-[#1c1c1e]">Masuk Akun</h2>
              <p className="text-[13.5px] text-[#57534e]">
                Masukkan email dan kata sandi akun Efika Creative Anda.
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Email Terdaftar
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.id"
                autoComplete="email"
                required
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-3 text-[14px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-pw" className="text-[13px] font-semibold text-[#1c1c1e]">
                  Kata Sandi
                </label>
                <Link
                  href="/lupa-password"
                  className="text-[12.5px] font-semibold text-[#ff4632] hover:underline"
                >
                  Lupa Kata Sandi?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-pw"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-3 pr-11 text-[14px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a847d] hover:text-[#1c1c1e] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={!hydrated || loading}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white transition-transform duration-150 active:scale-[0.97] hover:bg-[#e53a27] disabled:opacity-60 cursor-pointer"
            >
              <span>
                {loading
                  ? "Memverifikasi..."
                  : firstLogin
                    ? "Masuk & Buat Password Baru"
                    : "Masuk ke Portal"}
              </span>
              <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
            </button>

            <Link
              href="/lupa-password"
              className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6] transition-colors"
            >
              <span>Lupa Kata Sandi? Reset Mandiri</span>
              <KeyRound className="h-[15px] w-[15px]" strokeWidth={1.85} />
            </Link>
          </form>
        </div>
      </main>
    </div>
  );
}
