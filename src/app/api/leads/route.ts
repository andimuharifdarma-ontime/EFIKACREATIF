import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { createWithUniqueCode } from "@/lib/db/unique-code";

const createLeadSchema = z.object({
  picName: z.string().trim().min(2),
  brandName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phoneWa: z.string().trim().min(8),
  serviceCategory: z.string().trim().min(2),
  targetDuration: z.string().trim().min(2),
  targetDeadline: z.string().trim().optional(),
  budgetRange: z.string().trim().min(2),
  briefSummary: z.string().trim().min(5),
  attachmentUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || val.startsWith("/api/files/") || /^https?:\/\/\S+$/i.test(val),
      "URL lampiran tidak valid.",
    )
    .optional(),
  attachmentName: z.string().optional(),
  source: z.enum(["web_form", "whatsapp", "ai_escalation"]).default("web_form"),
});

const patchLeadSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["baru", "follow_up", "deal", "batal"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid." },
        { status: 400 },
      );
    }

    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
    }

    const parsedDeadline = parsed.data.targetDeadline
      ? new Date(`${parsed.data.targetDeadline.slice(0, 10)}T18:00:00+07:00`)
      : null;
    const validTargetDeadline =
      parsedDeadline && !Number.isNaN(parsedDeadline.getTime()) ? parsedDeadline : null;

    const lead = await createWithUniqueCode(
      "LD-",
      () => prisma.lead.count(),
      (code) =>
        prisma.lead.create({
          data: {
            code,
            ...parsed.data,
            targetDeadline: validTargetDeadline,
            email: parsed.data.email.toLowerCase(),
          },
        }),
    );

    await prisma.auditLog.create({
      data: {
        actorName: lead.picName,
        role: "client",
        action: `Mengirim pengajuan brief ${lead.serviceCategory} (${lead.brandName})`,
        entityCode: lead.code,
      },
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengajuan brief." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang dapat mengubah status lead." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = patchLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data status tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const lead = await prisma.lead.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ ok: true, lead });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui status lead." }, { status: 500 });
  }
}
