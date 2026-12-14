import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("accept_sop"),
    ndaEnabled: z.boolean(),
    signerName: z.string().trim().min(2).optional(),
  }),
  z.object({
    action: z.literal("submit_dp"),
    method: z.enum(["transfer", "qris", "tunai_onsite"]),
    proofUrl: z.string().optional(),
    proofFileName: z.string().optional(),
  }),
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const quotation = await prisma.quotation.findUnique({
    where: { dealToken: token },
    include: {
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!quotation) {
    return NextResponse.json({ error: "Tautan penawaran tidak ditemukan." }, { status: 404 });
  }

  const settings = await prisma.studioSetting.findUnique({ where: { id: "default" } });

  return NextResponse.json({
    quotation: {
      id: quotation.id,
      code: quotation.code,
      dealToken: quotation.dealToken,
      clientName: quotation.clientName,
      brandName: quotation.brandName,
      clientEmail: quotation.clientEmail,
      clientWa: quotation.clientWa,
      serviceTitle: quotation.serviceTitle,
      scopeBrief: quotation.scopeBrief,
      deliverables: quotation.deliverables,
      totalAmount: quotation.totalAmount,
      dpAmount: quotation.dpAmount,
      sopAcceptedAt: quotation.sopAcceptedAt?.toISOString(),
      ndaEnabled: quotation.ndaEnabled,
      status: quotation.status,
      expiresAt: quotation.expiresAt.toISOString(),
    },
    payments: quotation.payments.map((p) => ({
      id: p.id,
      code: p.code,
      termType: p.termType,
      method: p.method,
      amount: p.amount,
      status: p.status,
      receiptNumber: p.receiptNumber ?? undefined,
      proofUrl: p.proofKey ?? undefined,
      createdAt: p.createdAt.toISOString(),
    })),
    settings,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const quotation = await prisma.quotation.findUnique({ where: { dealToken: token } });
  if (!quotation) {
    return NextResponse.json({ error: "Tautan penawaran tidak ditemukan." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input tidak valid." }, { status: 400 });
    }

    if (parsed.data.action === "accept_sop") {
      const updated = await prisma.quotation.update({
        where: { id: quotation.id },
        data: {
          sopAcceptedAt: new Date(),
          ndaEnabled: parsed.data.ndaEnabled,
          status: quotation.status === "verified" ? "verified" : "sop_accepted",
        },
      });

      await prisma.auditLog.create({
        data: {
          actorName: parsed.data.signerName || quotation.clientName,
          role: "client",
          action: `Menyetujui SOP${parsed.data.ndaEnabled ? " & mengaktifkan NDA" : ""} pada ${quotation.code}`,
          entityCode: quotation.code,
        },
      });

      return NextResponse.json({ ok: true, quotation: updated });
    }

    const payCount = await prisma.payment.count();
    const payCode = `PAY-${String(payCount + 1).padStart(3, "0")}`;

    const payment = await prisma.payment.create({
      data: {
        code: payCode,
        quotationId: quotation.id,
        termType: "dp",
        method: parsed.data.method,
        source: "deal_link_01b",
        amount: quotation.dpAmount,
        status: "pending",
        proofKey: parsed.data.proofUrl || null,
      },
    });

    await prisma.quotation.update({
      where: { id: quotation.id },
      data: { status: "dp_submitted" },
    });

    await prisma.auditLog.create({
      data: {
        actorName: quotation.clientName,
        role: "client",
        action: `Mengirim konfirmasi DP 50% (${parsed.data.method}) untuk ${quotation.code}`,
        entityCode: payCode,
      },
    });

    return NextResponse.json({ ok: true, payment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal memproses aksi penawaran." }, { status: 500 });
  }
}
