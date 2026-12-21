import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { createWithUniqueCode } from "@/lib/db/unique-code";

const createDealSchema = z.object({
  leadId: z.string().optional(),
  clientName: z.string().trim().min(2),
  brandName: z.string().trim().min(2),
  clientEmail: z.string().trim().email(),
  clientWa: z.string().trim().min(8),
  serviceTitle: z.string().trim().min(2),
  scopeBrief: z.string().trim().min(5),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  totalAmount: z.number().int().positive(),
  targetDeadline: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat membuat tautan penawaran." },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const parsed = createDealSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data penawaran tidak valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const year = new Date().getFullYear();
    const slug = parsed.data.brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 20);
    const dpAmount = Math.round(parsed.data.totalAmount * 0.5);

    const parsedDeadline = parsed.data.targetDeadline
      ? new Date(`${parsed.data.targetDeadline.slice(0, 10)}T18:00:00+07:00`)
      : null;
    const validTargetDeadline =
      parsedDeadline && !Number.isNaN(parsedDeadline.getTime()) ? parsedDeadline : null;

    const quotation = await createWithUniqueCode(
      `QT-${year}-`,
      () => prisma.quotation.count(),
      (code) =>
        prisma.quotation.create({
          data: {
            code,
            dealToken: `efk-${slug || "deal"}-${randomBytes(12).toString("hex")}`,
            leadId: parsed.data.leadId || null,
            clientName: parsed.data.clientName,
            brandName: parsed.data.brandName,
            clientEmail: parsed.data.clientEmail.toLowerCase(),
            clientWa: parsed.data.clientWa,
            serviceTitle: parsed.data.serviceTitle,
            scopeBrief: parsed.data.scopeBrief,
            deliverables:
              parsed.data.deliverables.length > 0
                ? parsed.data.deliverables
                : [parsed.data.serviceTitle, "Preview View-Only", "Master File Final (.ZIP)"],
            totalAmount: parsed.data.totalAmount,
            dpAmount,
            targetDeadline: validTargetDeadline,
            status: "sent",
            expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          },
        }),
    );

    if (parsed.data.leadId) {
      await prisma.lead.update({
        where: { id: parsed.data.leadId },
        data: { status: "deal" },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menerbitkan Quotation & Tautan Khusus ${quotation.code} untuk ${quotation.brandName}`,
        entityCode: quotation.code,
      },
    });

    return NextResponse.json({ ok: true, quotation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal membuat penawaran." }, { status: 500 });
  }
}
