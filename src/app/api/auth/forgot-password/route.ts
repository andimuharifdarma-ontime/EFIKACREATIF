import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { hashSecretToken } from "@/lib/auth/password";
import { isSmtpConfigured } from "@/lib/env";
import { sendPasswordResetOtpEmail } from "@/lib/mail/send-otp";

const forgotSchema = z.object({
  identifier: z
    .string()
    .trim()
    .email("Masukkan alamat email terdaftar yang valid (contoh: nama@email.com)."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawEmail = String(body?.email ?? body?.identifier ?? "").trim();
    const parsed = forgotSchema.safeParse({ identifier: rawEmail });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Masukkan alamat email yang valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
    }

    if (!isSmtpConfigured() && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          error:
            "Layanan pengiriman email OTP belum aktif. Silakan gunakan tombol Bantuan Reset via WhatsApp Admin di bawah.",
        },
        { status: 503 },
      );
    }

    const email = parsed.data.identifier.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { email, isActive: true },
    });

    if (!user) {
      return NextResponse.json({
        ok: true,
        channel: "email",
        message: "Jika email terdaftar, kode OTP 6 digit telah dikirim ke inbox Anda (berlaku 15 menit).",
      });
    }

    const otp = String(randomInt(100000, 999999));
    const resetTokenHash = await hashSecretToken(otp);
    const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetTokenHash, resetTokenExpires },
    });

    if (isSmtpConfigured()) {
      try {
        await sendPasswordResetOtpEmail({
          to: user.email,
          fullName: user.fullName,
          otp,
        });
      } catch (mailError) {
        console.error("[forgot-password] SMTP send error:", mailError);
        return NextResponse.json(
          {
            error:
              "Gagal mengirim email OTP saat ini. Coba lagi sebentar atau hubungi WhatsApp Admin untuk reset cepat.",
          },
          { status: 502 },
        );
      }
    }

    return NextResponse.json({
      ok: true,
      channel: "email",
      message: "Jika email terdaftar, kode OTP 6 digit telah dikirim ke inbox Anda (berlaku 15 menit).",
      ...(process.env.NODE_ENV !== "production" && !isSmtpConfigured()
        ? { devOtpPreview: otp }
        : {}),
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan reset." }, { status: 500 });
  }
}
