"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { AuthTopHeader } from "@/features/auth/components/AuthTopHeader";

export default function ForceChangePasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user?.email) setUserEmail(String(d.user.email));
      })
      .catch(() => {});
  }, []);

  const hasMinLen = newPassword.length >= 8;
  const hasAlphaNum = /[A-Za-z]/.test(newPassword) && /\d/.test(newPassword);
  const matches = newPassword.length > 0 && newPassword === confirmPassword;
  const allValid = hasMinLen && hasAlphaNum && matches;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!allValid) return;
    setSaving(true);
    try {
      await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
    } catch {
      // Demo fallback still redirects
    }
    router.push("/client");
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col">
      <AuthTopHeader />

      <main className="mx-auto flex w-full max-w-[640px] flex-1 items-center justify-center px-5 py-12">
        <form
          onSubmit={handleSubmit}
          className="w-full rounded-[20px] border border-[#e4ddd6] bg-white p-8 sm:p-9 space-y-[18px]"
        >
          <span className="inline-flex rounded-[6px] bg-[#fff1ee] px-2.5 py-1 text-[11.5px] font-semibold text-[#ff4632]">
            Login Pertama · Wajib Buat Password Pribadi
          </span>

          <h1 className="text-[28px] font-bold tracking-[-0.015em] text-[#1c1c1e]">
            Buat Password Baru Anda
          </h1>
          <p className="text-[14px] leading-[1.55] text-[#57534e]">
            {userEmail ? (
              <>
                Akun <strong>{userEmail}</strong> terverifikasi. Buat password pribadi baru dan
                konfirmasi sebelum masuk ke Portal Klien.
              </>
            ) : (
              "Akun Anda terverifikasi. Buat password pribadi baru dan konfirmasi sebelum masuk ke Portal Klien."
            )}
          </p>

          <div className="space-y-1.5">
            <label htmlFor="pw-new" className="block text-[13px] font-semibold text-[#1c1c1e]">
              Password Baru
            </label>
            <div className="flex items-center rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5">
              <input
                id="pw-new"
                type={showPw ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="flex-1 bg-transparent text-[14px] text-[#1c1c1e] focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label="Tampilkan password"
                className="text-[#8a847d] hover:text-[#1c1c1e] cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pw-confirm" className="block text-[13px] font-semibold text-[#1c1c1e]">
              Konfirmasi Password Baru
            </label>
            <input
              id="pw-confirm"
              type={showPw ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3.5 py-2.5 text-[14px] text-[#1c1c1e] focus:border-[#ff4632] focus:outline-none"
              required
            />
          </div>

          <div className="rounded-[12px] border border-[#15803d] bg-[#ecfdf3] p-3.5 space-y-1.5 text-[12.5px] font-medium text-[#15803d]">
            <p className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              Minimal 8 karakter ({hasMinLen ? "terpenuhi" : "belum terpenuhi"})
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              Kombinasi huruf &amp; angka ({hasAlphaNum ? "terpenuhi" : "belum terpenuhi"})
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              Konfirmasi password cocok ({matches ? "terpenuhi" : "belum cocok"})
            </p>
          </div>

          <button
            type="submit"
            disabled={!allValid || saving}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#ff4632] px-[18px] py-[11px] text-[13.5px] font-semibold text-white hover:bg-[#e53a27] disabled:opacity-50 cursor-pointer"
          >
            <span>{saving ? "Menyimpan..." : "Simpan Password & Masuk Portal Klien"}</span>
            <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </button>
        </form>
      </main>
    </div>
  );
}
