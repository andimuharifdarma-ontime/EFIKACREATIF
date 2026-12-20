import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

const OTP_MAX_ATTEMPTS = 5;
const OTP_WINDOW_MS = 15 * 60 * 1000;
const otpAttempts = new Map<string, { count: number; resetAt: number }>();

function checkOtpRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = otpAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    otpAttempts.set(key, { count: 1, resetAt: now + OTP_WINDOW_MS });
    return true;
  }
  if (entry.count >= OTP_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function buildExactPhoneCandidates(raw: string): string[] {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 9) return [];
  const local = digits.startsWith("62") ? `0${digits.slice(2)}` : digits.startsWith("0") ? digits : `0${digits}`;
  const intl = `62${local.slice(1)}`;
  return [raw.trim(), local, intl, `+${intl}`];
}

const resetSchema = z
  .object({
    identifier: z.string().trim().min(5),
    otp: z.string().length(6, "Kode OTP wajib 6 digit angka."),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .regex(/[A-Z]/, "Harus mengandung minimal 1 huruf besar.")
      .regex(/[0-9]/, "Harus mengandung minimal 1 angka."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data reset tidak valid." },
        { status: 400 },
      );
    }

    const ident = parsed.data.identifier.trim().toLowerCase();
    if (!checkOtpRateLimit(ident)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan OTP. Silakan coba lagi setelah 15 menit." },
        { status: 429 },
      );
    }

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
    }

    const isEmail = ident.includes("@");
    const phoneCandidates = isEmail ? [] : buildExactPhoneCandidates(ident);
    const user =
      isEmail || phoneCandidates.length > 0
        ? await prisma.user.findFirst({
            where: {
              ...(isEmail ? { email: ident } : { phoneWa: { in: phoneCandidates } }),
              isActive: true,
            },
          })
        : null;

    if (!user || !user.resetTokenHash || !user.resetTokenExpires) {
      return NextResponse.json(
        { error: "Kode OTP tidak valid atau sudah kedaluwarsa." },
        { status: 400 },
      );
    }

    if (user.resetTokenExpires.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Kode OTP sudah kedaluwarsa. Silakan minta ulang." },
        { status: 400 },
      );
    }

    const validOtp = await verifyPassword(parsed.data.otp, user.resetTokenHash);
    if (!validOtp) {
      return NextResponse.json({ error: "Kode OTP tidak sesuai." }, { status: 400 });
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        mustChangePassword: false,
        resetTokenHash: null,
        resetTokenExpires: null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal mereset kata sandi." }, { status: 500 });
  }
}
