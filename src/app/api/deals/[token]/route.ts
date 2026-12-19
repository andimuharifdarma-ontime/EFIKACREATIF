import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { getPrisma } from "@/lib/db/prisma";
import { createWithUniqueCode } from "@/lib/db/unique-code";

const DEFAULT_MILESTONES = [
  "Kickoff & Pemahaman Brief",
  "Eksplorasi Konsep Visual",
  "Presentasi Draft Awal",
  "Tahap Revisi & Penyempurnaan",
  "Finalisasi & Persiapan Master File",
];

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
  z.object({
    action: z.literal("ensure_client_access"),
  }),
]);

async function ensureClientAccountAndProject(quotation: {
  id: string;
  code: string;
  clientName: string;
  brandName: string;
  clientEmail: string;
  clientWa: string;
  serviceTitle: string;
  scopeBrief: string;
  totalAmount: number;
  ndaEnabled: boolean;
}) {
  const prisma = getPrisma()!;
  const email = quotation.clientEmail.trim().toLowerCase();
  let clientUser = await prisma.user.findUnique({ where: { email } });
  let tempPassword: string | null = null;
  let existingPersonalAccount = false;

  if (!clientUser) {
    tempPassword = `EFK-${randomInt(1000, 9999)}-TMP`;
    const passwordHash = await hashPassword(tempPassword);
    clientUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: quotation.clientName,
        phoneWa: quotation.clientWa,
        companyName: quotation.brandName,
        role: "client",
        mustChangePassword: true,
        isActive: true,
      },
    });
  } else if (clientUser.mustChangePassword) {
    tempPassword = `EFK-${randomInt(1000, 9999)}-TMP`;
    const passwordHash = await hashPassword(tempPassword);
    clientUser = await prisma.user.update({
      where: { id: clientUser.id },
      data: { passwordHash },
    });
  } else {
    existingPersonalAccount = true;
  }

  let project = await prisma.project.findFirst({
    where: { quotationId: quotation.id },
  });

  if (!project) {
    project = await createWithUniqueCode(
      "PRJ-",
      () => prisma.project.count(),
      (projCode) =>
        prisma.project.create({
          data: {
            code: projCode,
            quotationId: quotation.id,
            clientId: clientUser.id,
            brandName: quotation.brandName,
            title: `${quotation.serviceTitle} — ${quotation.brandName}`,
            serviceCategory: quotation.serviceTitle,
            briefFinal: quotation.scopeBrief,
            totalValue: quotation.totalAmount,
            progressPct: 0,
            status: "menunggu_dp",
            paymentStatus: "unpaid",
            ndaEnabled: quotation.ndaEnabled,
            deadlineAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            milestones: {
              create: DEFAULT_MILESTONES.map((title, idx) => ({
                stepOrder: idx + 1,
                title,
                isCompleted: false,
              })),
            },
          },
        }),
    );
  }

  return { clientUser, project, tempPassword, existingPersonalAccount };
}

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
    include: { payments: { orderBy: { createdAt: "desc" } } },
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

    if (parsed.data.action === "ensure_client_access") {
      if (quotation.status !== "dp_submitted" && quotation.status !== "verified") {
        return NextResponse.json(
          { error: "Konfirmasi DP 50% diperlukan terlebih dahulu." },
          { status: 403 },
        );
      }
      const provisioned = await ensureClientAccountAndProject(quotation);
      return NextResponse.json({
        ok: true,
        tempPassword: provisioned.tempPassword,
        existingPersonalAccount: provisioned.existingPersonalAccount,
        projectCode: provisioned.project.code,
      });
    }

    const dpInput = parsed.data;
    const provisioned = await ensureClientAccountAndProject(quotation);
    const payment = await createWithUniqueCode(
      "PAY-",
      () => prisma.payment.count(),
      (payCode) =>
        prisma.payment.create({
          data: {
            code: payCode,
            quotationId: quotation.id,
            projectId: provisioned.project.id,
            termType: "dp",
            method: dpInput.method,
            source: "deal_link_01b",
            amount: quotation.dpAmount,
            status: "pending",
            proofKey: dpInput.proofUrl || null,
          },
        }),
    );
    const payCode = payment.code;

    await prisma.quotation.update({
      where: { id: quotation.id },
      data: { status: "dp_submitted" },
    });

    await prisma.auditLog.create({
      data: {
        actorName: quotation.clientName,
        role: "client",
        action: `Mengirim konfirmasi DP 50% (${parsed.data.method}) & mengaktifkan akun klien untuk ${quotation.code}`,
        entityCode: payCode,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        payment,
        tempPassword: provisioned.tempPassword,
        existingPersonalAccount: provisioned.existingPersonalAccount,
        projectCode: provisioned.project.code,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Gagal memproses aksi penawaran." }, { status: 500 });
  }
}
