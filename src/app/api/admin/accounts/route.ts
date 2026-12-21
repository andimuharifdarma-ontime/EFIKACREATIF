import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import { getPrisma } from "@/lib/db/prisma";

const accountActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_staff"),
    fullName: z.string().trim().min(2),
    email: z.string().trim().email(),
    phoneWa: z.string().trim().min(8),
    role: z.enum(["designer", "creative_director", "admin"]),
  }),
  z.object({
    action: z.literal("reset_password"),
    userId: z.string().min(1),
  }),
  z.object({
    action: z.literal("toggle_active"),
    userId: z.string().min(1),
    isActive: z.boolean(),
  }),
]);

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phoneWa: true,
  companyName: true,
  role: true,
  mustChangePassword: true,
  isActive: true,
  createdAt: true,
} as const;

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = accountActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Permintaan akun tidak valid." },
        { status: 400 },
      );
    }

    if (parsed.data.action === "create_staff") {
      const email = parsed.data.email.toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
      }
      const tempPassword = `EFK-${randomInt(1000, 9999)}-TMP`;
      const passwordHash = await hashPassword(tempPassword);
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          fullName: parsed.data.fullName,
          phoneWa: parsed.data.phoneWa,
          companyName: "Efika Creative Studio",
          role: parsed.data.role,
          mustChangePassword: true,
          isActive: true,
        },
        select: SAFE_USER_SELECT,
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `Menambahkan akun staff ${user.fullName} (${user.role})`,
          entityCode: user.email,
        },
      });
      return NextResponse.json({ ok: true, user, tempPassword }, { status: 201 });
    }

    if (parsed.data.action === "reset_password") {
      const tempPassword = `EFK-${randomInt(1000, 9999)}-TMP`;
      const passwordHash = await hashPassword(tempPassword);
      const user = await prisma.user.update({
        where: { id: parsed.data.userId },
        data: { passwordHash, mustChangePassword: true },
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `Menerbitkan Password Sementara baru untuk ${user.email}`,
          entityCode: user.email,
        },
      });
      return NextResponse.json({ ok: true, email: user.email, tempPassword });
    }

    if (parsed.data.userId === session.userId && !parsed.data.isActive) {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan akun Admin yang sedang digunakan." },
        { status: 400 },
      );
    }

    const updated = await prisma.user.update({
      where: { id: parsed.data.userId },
      data: { isActive: parsed.data.isActive },
      select: SAFE_USER_SELECT,
    });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `${parsed.data.isActive ? "Mengaktifkan kembali" : "Menonaktifkan"} akun ${updated.email}`,
        entityCode: updated.email,
      },
    });
    return NextResponse.json({ ok: true, user: updated });
  } catch {
    return NextResponse.json({ error: "Gagal mengelola akun pengguna." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "ID akun tidak valid." }, { status: 400 });
  }
  if (id === session.userId) {
    return NextResponse.json(
      { error: "Anda tidak dapat menghapus akun Admin yang sedang digunakan." },
      { status: 400 },
    );
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        _count: {
          select: {
            clientProjects: true,
            uploadedVersions: true,
            revisions: true,
            incentives: true,
          },
        },
      },
    });
    if (!target) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    if (target.role === "admin") {
      const otherActiveAdmins = await prisma.user.count({
        where: { role: "admin", isActive: true, id: { not: target.id } },
      });
      if (otherActiveAdmins === 0) {
        return NextResponse.json(
          { error: "Tidak dapat menghapus satu-satunya akun Admin aktif." },
          { status: 400 },
        );
      }
    }

    const linkedTotal =
      target._count.clientProjects +
      target._count.uploadedVersions +
      target._count.revisions +
      target._count.incentives;
    if (linkedTotal > 0) {
      return NextResponse.json(
        {
          error:
            "Akun ini masih terhubung dengan riwayat proyek, berkas, revisi, atau insentif. Gunakan tombol 'Nonaktifkan' agar histori proyek tetap utuh.",
        },
        { status: 409 },
      );
    }

    // Clean nullable & array references before deleting user
    const supportProjects = await prisma.project.findMany({
      where: { supportDesignerIds: { has: target.id } },
      select: { id: true, supportDesignerIds: true },
    });
    for (const prj of supportProjects) {
      await prisma.project.update({
        where: { id: prj.id },
        data: { supportDesignerIds: prj.supportDesignerIds.filter((uid) => uid !== target.id) },
      });
    }

    await prisma.auditLog.updateMany({ where: { actorId: target.id }, data: { actorId: null } });
    await prisma.uploadedFile.updateMany({
      where: { uploadedById: target.id },
      data: { uploadedById: null },
    });

    await prisma.user.delete({ where: { id: target.id } });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menghapus permanen akun ${target.fullName} (${target.email} · ${target.role})`,
        entityCode: target.email,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus akun pengguna." }, { status: 500 });
  }
}
