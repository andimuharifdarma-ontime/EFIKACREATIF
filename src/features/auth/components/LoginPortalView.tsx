"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, KeyRound } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { AuthTopHeader } from "./AuthTopHeader";

const DEMO_ACCOUNTS = [
  { label: "Klien (Andi)", email: "andi@kopisenja.id", route: "/client" },
  { label: "Klien Baru (D-05)", email: "siti@dapoerrasa.id", route: "/ganti-password" },
  { label: "Admin (Bagus)", email: "admin@efikacreative.id", route: "/admin" },
  { label: "Studio (Raka/Ihsan)", email: "raka@efikacreative.id", route: "/studio" },
];

export function LoginPortalView({
  initialEmail,
  firstLogin,
}: {
  initialEmail?: string;
  firstLogin?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail || "andi@kopisenja.id");
  const [password, setPassword] = useState(firstLogin ? "EFK-8492-TMP" : "EFK-8492-TMP");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        setError(data.error || "Email atau password tidak sesuai.");
        setLoading(false);
        return;
      }
      if (firstLogin || data.user?.mustChangePassword) {
        router.push(`/ganti-password?email=${encodeURIComponent(email)}`);
        return;
      }
      router.push(data.redirectTo || "/client");
    } catch {
      setError("Gagal menghubungi server login.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col">
      <AuthTopHeader />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-5 py-12 sm:px-8 lg:px-[80px]">
        <div className="grid w-full max-w-[1116px] grid-cols-1 gap-9 lg:grid-cols-2 lg:items-center">
          <div className="rounded-[20px] bg-[#1c1c1e] p-8 sm:p-9 text-white space-y-[18px]">
            <EfikaLogo variant="dark" size="sm" />
            <h1 className="text-2xl sm:text-[32px] font-bold leading-[1.15] tracking-[-0.02em]">
              Masuk ke Portal Klien Efika Creative.
            </h1>
            <p className="text-[14px] leading-[1.55] text-[#a8a29e]">
              Gunakan email terdaftar dan Password Sementara (EFK-8492-TMP) yang otomatis
              dibuat setelah DP 50% terverifikasi.
            </p>
            <div className="rounded-[12px] bg-[#27272a] p-3.5 space-y-1.5">
              <p className="text-[13px] font-bold text-[#ff8528]">Login Pertama Kali?</p>
              <p className="text-[12.5px] leading-[1.45] text-[#a8a29e]">
                Setelah login dengan Password Sementara, Anda akan otomatis diarahkan membuat
                password pribadi baru.
              </p>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a8a29e]">
                Akses Cepat Demo Multi-Peran
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => router.push(acc.route)}
                    className="rounded-[8px] border border-white/15 bg-white/5 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-white/12 transition-colors cursor-pointer"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[20px] border border-[#e4ddd6] bg-white p-8 sm:p-9 space-y-4"
          >
            <h2 className="text-[24px] font-bold text-[#1c1c1e]">Login Akun Anda</h2>

            <label className="block space-y-1.5">
              <span className="block text-[13px] font-semibold text-[#1c1c1e]">
                Email Terdaftar
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-3 text-[14px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-pw" className="text-[13px] font-semibold text-[#1c1c1e]">
                  Kata Sandi / Password Sementara
                </label>
                <Link
                  href="/lupa-password"
                  className="text-[12.5px] font-semibold text-[#ff4632] hover:underline"
                >
                  Lupa Kata Sandi?
                </Link>
              </div>
              <input
                id="login-pw"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-3 text-[14px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27] disabled:opacity-60 cursor-pointer"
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
              className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-[18px] py-[11px] text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6]"
            >
              <span>Lupa Password? Reset via Email / WA</span>
              <KeyRound className="h-[15px] w-[15px]" strokeWidth={1.85} />
            </Link>
          </form>
        </div>
      </main>
    </div>
  );
}
