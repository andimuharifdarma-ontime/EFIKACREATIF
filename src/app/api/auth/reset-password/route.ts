import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

const resetSchema = z
  .object({
    identifier: z.string().min(4),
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
