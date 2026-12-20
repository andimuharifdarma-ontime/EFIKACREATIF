import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";

const catalogActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upsert_service"),
    id: z.string().optional(),
    name: z.string().trim().min(2),
    category: z.string().trim().min(2),
    tagline: z.string().trim().min(2),
    description: z.string().trim().min(5),
    durationDays: z.string().trim().min(2),
    basePrice: z.number().int().positive(),
    deliverables: z.array(z.string().trim().min(1)).default([]),
    imageUrl: z.string().optional(),
  }),
  z.object({
    action: z.literal("create_incentive"),
    projectId: z.string().min(1),
    designerId: z.string().min(1),
    percentage: z.number().int().min(1).max(100),
  }),
  z.object({
    action: z.literal("mark_incentive_paid"),
    incentiveId: z.string().min(1),
  }),
  z.object({
    action: z.literal("update_settings"),
    studioName: z.string().trim().min(2),
    waPhone: z.string().trim().min(8),
    bankName: z.string().trim().min(2),
    bankAccount: z.string().trim().min(4),
    bankHolder: z.string().trim().min(2),
    qrisUrl: z.string().optional(),
    sopTemplate: z.string().trim().min(10),
    ndaTemplate: z.string().trim().min(10),
  }),
]);

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = catalogActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    if (parsed.data.action === "upsert_service") {
      const slug = parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const payload = {
        name: parsed.data.name,
        category: parsed.data.category,
        tagline: parsed.data.tagline,
        description: parsed.data.description,
        durationDays: parsed.data.durationDays,
        basePrice: parsed.data.basePrice,
        deliverables: parsed.data.deliverables,
        ...(parsed.data.imageUrl !== undefined
          ? { imageUrl: parsed.data.imageUrl || null }
          : {}),
      };
      const service = parsed.data.id
        ? await prisma.servicePackage.update({
            where: { id: parsed.data.id },
            data: payload,
          })
        : await prisma.servicePackage.upsert({
            where: { slug },
            update: payload,
            create: { slug, ...payload, imageUrl: parsed.data.imageUrl || null },
          });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `${parsed.data.id ? "Memperbarui" : "Menambahkan"} layanan desain "${service.name}"`,
          entityCode: "LAYANAN",
        },
      });
      return NextResponse.json({ ok: true, service }, { status: 201 });
    }

    if (parsed.data.action === "create_incentive") {
      const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
      if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
      const bonusAmount = Math.round((project.totalValue * parsed.data.percentage) / 100);
      const incentive = await prisma.designerIncentive.create({
        data: {
          projectId: project.id,
          designerId: parsed.data.designerId,
          projectValue: project.totalValue,
          percentage: parsed.data.percentage,
          bonusAmount,
          status: project.paymentStatus === "paid_full" ? "siap_cair" : "menunggu_lunas",
        },
      });
      return NextResponse.json({ ok: true, incentive }, { status: 201 });
    }

    if (parsed.data.action === "mark_incentive_paid") {
      const incentive = await prisma.designerIncentive.update({
        where: { id: parsed.data.incentiveId },
        data: { status: "dicairkan", paidAt: new Date() },
      });
      return NextResponse.json({ ok: true, incentive });
    }

    const setting = await prisma.studioSetting.upsert({
      where: { id: "default" },
      update: {
        studioName: parsed.data.studioName,
        waPhone: parsed.data.waPhone,
        bankName: parsed.data.bankName,
        bankAccount: parsed.data.bankAccount,
        bankHolder: parsed.data.bankHolder,
        qrisUrl: parsed.data.qrisUrl || null,
        sopTemplate: parsed.data.sopTemplate,
        ndaTemplate: parsed.data.ndaTemplate,
      },
      create: {
        id: "default",
        studioName: parsed.data.studioName,
        waPhone: parsed.data.waPhone,
        bankName: parsed.data.bankName,
        bankAccount: parsed.data.bankAccount,
        bankHolder: parsed.data.bankHolder,
        qrisUrl: parsed.data.qrisUrl || null,
        sopTemplate: parsed.data.sopTemplate,
        ndaTemplate: parsed.data.ndaTemplate,
      },
    });
    return NextResponse.json({ ok: true, setting });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}

const toggleServiceSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  try {
    const parsed = toggleServiceSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }
    const updated = await prisma.servicePackage.update({
      where: { id: parsed.data.id },
      data: { isActive: parsed.data.isActive },
    });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `${parsed.data.isActive ? "Menayangkan" : "Menyembunyikan"} layanan "${updated.name}"`,
        entityCode: "LAYANAN",
      },
    });
    return NextResponse.json({ ok: true, service: updated });
  } catch {
    return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
  }
}

export async function DELETE(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang." }, { status: 403 });
  }
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
  }
  try {
    const deleted = await prisma.servicePackage.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menghapus layanan desain "${deleted.name}"`,
        entityCode: "LAYANAN",
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
  }
}
