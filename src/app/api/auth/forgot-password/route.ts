import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";

const forgotSchema = z.object({
  identifier: z.string().min(4, "Masukkan email atau nomor WhatsApp terdaftar."),
  channel: z.enum(["whatsapp", "email"]).default("whatsapp"),
});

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
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: ident }, { phoneWa: { contains: ident.replace(/^0/, "") } }],
        isActive: true,
      },
    });

    if (!user) {
      // Return generic success to avoid account enumeration
      return NextResponse.json({
        ok: true,
        message: "Jika akun terdaftar, kode OTP 6 digit telah dikirim.",
      });
    }

    const otp = String(randomInt(100000, 999999));
    const resetTokenHash = await hashPassword(otp);
    const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetTokenHash, resetTokenExpires },
    });

    return NextResponse.json({
      ok: true,
      email: user.email,
      channel: parsed.data.channel,
      message: "Kode OTP 6 digit telah diterbitkan (berlaku 15 menit).",
      ...(process.env.NODE_ENV !== "production" ? { devOtpPreview: otp } : {}),
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan reset." }, { status: 500 });
  }
}
