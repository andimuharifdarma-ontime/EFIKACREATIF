import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";

const createMeetingSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().trim().min(3),
  category: z.enum(["konsultasi", "review_desain", "final_handover"]).default("review_desain"),
  scheduledAt: z.string().min(6),
});

const patchMeetingSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["menunggu", "dikonfirmasi", "selesai", "dibatalkan"]),
  meetUrl: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createMeetingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data jadwal meeting tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
    if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    if (session.role === "client" && project.clientId !== session.userId) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const meeting = await prisma.meeting.create({
      data: {
        projectId: project.id,
        title: parsed.data.title,
        category: parsed.data.category,
        scheduledAt: new Date(parsed.data.scheduledAt),
        meetUrl: "https://meet.google.com/efk-menunggu-konfirmasi",
        status: session.role === "admin" ? "dikonfirmasi" : "menunggu",
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Mengajukan jadwal meeting "${meeting.title}" (${project.code})`,
        entityCode: project.code,
      },
    });

    return NextResponse.json({ ok: true, meeting }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal membuat jadwal meeting." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat mengonfirmasi booking meeting." },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const parsed = patchMeetingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data konfirmasi tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const updated = await prisma.meeting.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.meetUrl ? { meetUrl: parsed.data.meetUrl } : {}),
        reminderH1Sent: parsed.data.status === "dikonfirmasi",
      },
    });

    return NextResponse.json({ ok: true, meeting: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui jadwal meeting." }, { status: 500 });
  }
}
