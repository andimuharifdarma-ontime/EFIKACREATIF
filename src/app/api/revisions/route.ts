import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";

const createRevisionSchema = z.object({
  projectId: z.string().min(1),
  versionLabel: z.string().trim().min(1),
  notes: z.string().trim().min(4),
  attachmentUrl: z.string().optional(),
  attachmentName: z.string().optional(),
});

const patchRevisionSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["menunggu", "dikerjakan", "selesai"]),
  designerReply: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "client") {
    return NextResponse.json({ error: "Hanya Klien yang dapat mengajukan revisi." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createRevisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Catatan revisi minimal 4 karakter." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
    if (!project || project.clientId !== session.userId) {
      return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    }

    const revision = await prisma.revision.create({
      data: {
        projectId: project.id,
        clientId: session.userId,
        versionLabel: parsed.data.versionLabel,
        notes: parsed.data.notes,
        attachmentUrl: parsed.data.attachmentUrl || null,
        attachmentName: parsed.data.attachmentName || null,
      },
    });

    await prisma.project.update({
      where: { id: project.id },
      data: { status: "revisi" },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Mengajukan revisi ${parsed.data.versionLabel} langsung ke Tim Desain (${project.code})`,
        entityCode: project.code,
      },
    });

    return NextResponse.json({ ok: true, revision }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal mengirim revisi." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || (session.role !== "designer" && session.role !== "creative_director")) {
    return NextResponse.json(
      { error: "Hanya Tim Desain yang dapat menindaklanjuti revisi." },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const parsed = patchRevisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status revisi tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const updated = await prisma.revision.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.designerReply !== undefined
          ? { designerReply: parsed.data.designerReply }
          : {}),
      },
      include: { project: true },
    });

    if (parsed.data.status === "selesai") {
      await prisma.project.update({
        where: { id: updated.projectId },
        data: { status: "menunggu_review" },
      });
    }

    return NextResponse.json({ ok: true, revision: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui revisi." }, { status: 500 });
  }
}
