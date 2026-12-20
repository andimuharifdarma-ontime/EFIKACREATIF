import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { hashSecretToken } from "@/lib/auth/password";

const forgotSchema = z.object({
  identifier: z.string().trim().min(5, "Masukkan email atau nomor WhatsApp terdaftar."),
  channel: z.enum(["whatsapp", "email"]).default("whatsapp"),
});

function buildExactPhoneCandidates(raw: string): string[] {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 9) return [];
  const local = digits.startsWith("62") ? `0${digits.slice(2)}` : digits.startsWith("0") ? digits : `0${digits}`;
  const intl = `62${local.slice(1)}`;
  return [raw.trim(), local, intl, `+${intl}`];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
    }

    const ident = parsed.data.identifier.trim().toLowerCase();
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

    if (!user) {
      return NextResponse.json({
        ok: true,
        message: "Jika akun terdaftar, kode OTP 6 digit telah dikirim.",
      });
    }

    const otp = String(randomInt(100000, 999999));
    const resetTokenHash = await hashSecretToken(otp);
    const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetTokenHash, resetTokenExpires },
    });

    return NextResponse.json({
      ok: true,
      channel: parsed.data.channel,
      message: "Jika akun terdaftar, kode OTP 6 digit telah dikirim (berlaku 15 menit).",
      ...(process.env.NODE_ENV !== "production" ? { devOtpPreview: otp } : {}),
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan reset." }, { status: 500 });
  }
}
