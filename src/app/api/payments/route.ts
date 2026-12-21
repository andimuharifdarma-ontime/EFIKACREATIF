import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { hashPassword } from "@/lib/auth/password";
import { getPrisma } from "@/lib/db/prisma";
import { createWithUniqueCode } from "@/lib/db/unique-code";

const createPaymentSchema = z.object({
  projectId: z.string().optional(),
  quotationId: z.string().optional(),
  termType: z.enum(["dp", "cicilan", "pelunasan"]).default("pelunasan"),
  method: z.enum(["transfer", "qris", "tunai_onsite"]).default("transfer"),
  amount: z.number().int().positive(),
  proofUrl: z.string().optional(),
});

const verifyPaymentSchema = z.object({
  paymentId: z.string().min(1),
  decision: z.enum(["verified", "rejected"]),
});

const DEFAULT_MILESTONES = [
  "Kickoff & Pemahaman Brief",
  "Eksplorasi Konsep Visual",
  "Presentasi Draft Awal",
  "Tahap Revisi & Penyempurnaan",
  "Finalisasi & Persiapan Master File",
];

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data pembayaran tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    let quotationId = parsed.data.quotationId;
    if (parsed.data.projectId) {
      const proj = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
      if (!proj?.quotationId) {
        return NextResponse.json({ error: "Proyek tidak memiliki penawaran terkait." }, { status: 404 });
      }
      if (session.role === "client" && proj.clientId !== session.userId) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      if (quotationId && quotationId !== proj.quotationId) {
        return NextResponse.json({ error: "Penawaran tidak sesuai dengan proyek." }, { status: 403 });
      }
      quotationId = proj.quotationId;
    }

    if (!quotationId) {
      return NextResponse.json({ error: "Quotation tidak ditemukan." }, { status: 400 });
    }

    if (session.role === "client") {
      const qt = await prisma.quotation.findUnique({
        where: { id: quotationId },
        select: { clientEmail: true },
      });
      if (!qt || qt.clientEmail.toLowerCase() !== session.email.toLowerCase()) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
    }

    const payment = await createWithUniqueCode(
      "PAY-",
      () => prisma.payment.count(),
      (code) =>
        prisma.payment.create({
          data: {
            code,
            quotationId,
            projectId: parsed.data.projectId || null,
            termType: parsed.data.termType,
            method: parsed.data.method,
            source: session.role === "admin" ? "admin_onsite" : "client_portal",
            amount: parsed.data.amount,
            status: "pending",
            proofKey: parsed.data.proofUrl || null,
          },
        }),
    );
    const code = payment.code;

    if (parsed.data.projectId && parsed.data.termType === "pelunasan") {
      await prisma.project.update({
        where: { id: parsed.data.projectId },
        data: { paymentStatus: "full_submitted" },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Mengunggah konfirmasi pembayaran ${parsed.data.termType.toUpperCase()} (${code})`,
        entityCode: code,
      },
    });

    return NextResponse.json({ ok: true, payment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal mencatat pembayaran." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang dapat memverifikasi pembayaran." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input verifikasi tidak valid." }, { status: 400 });
    }

    const prisma = getPrisma();
    if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

    const payment = await prisma.payment.findUnique({
      where: { id: parsed.data.paymentId },
      include: { quotation: true, project: true },
    });
    if (!payment) {
      return NextResponse.json({ error: "Pembayaran tidak ditemukan." }, { status: 404 });
    }

    if (parsed.data.decision === "rejected") {
      const rejected = await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "rejected" },
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `Menolak bukti pembayaran ${payment.code} (minta unggah ulang)`,
          entityCode: payment.code,
        },
      });
      return NextResponse.json({ ok: true, payment: rejected });
    }

    const receiptNumber =
      payment.termType === "dp"
        ? `KWT-DP-${payment.quotation.code.replace("QT-", "")}`
        : `INV-LNS-${payment.quotation.code.replace("QT-", "")}`;

    let generatedTempPassword: string | null = null;
    let createdProjectCode: string | null = null;
    let linkedProjectId = payment.projectId;

    if (payment.termType === "dp") {
      // 1. Auto-create Client Account with one-time temporary password (mustChangePassword = true)
      const email = payment.quotation.clientEmail.toLowerCase();
      let clientUser = await prisma.user.findUnique({ where: { email } });
      if (!clientUser) {
        generatedTempPassword = `EFK-${randomInt(1000, 9999)}-TMP`;
        const passwordHash = await hashPassword(generatedTempPassword);
        clientUser = await prisma.user.create({
          data: {
            email,
            passwordHash,
            fullName: payment.quotation.clientName,
            phoneWa: payment.quotation.clientWa,
            companyName: payment.quotation.brandName,
            role: "client",
            mustChangePassword: true,
            isActive: true,
          },
        });
      }

      // 2. Activate existing menunggu_dp project or create new active project
      const existingProj = linkedProjectId
        ? await prisma.project.findUnique({ where: { id: linkedProjectId } })
        : await prisma.project.findFirst({ where: { quotationId: payment.quotationId } });

      if (existingProj) {
        await prisma.project.update({
          where: { id: existingProj.id },
          data: {
            status: existingProj.status === "menunggu_dp" ? "berjalan" : existingProj.status,
            paymentStatus: "dp_verified",
            progressPct: Math.max(existingProj.progressPct, 10),
          },
        });
        await prisma.projectMilestone.updateMany({
          where: { projectId: existingProj.id, stepOrder: 1 },
          data: { isCompleted: true, completedAt: new Date() },
        });
        linkedProjectId = existingProj.id;
        createdProjectCode = existingProj.code;
      } else {
        const projCount = await prisma.project.count();
        createdProjectCode = `PRJ-${String(projCount + 1).padStart(3, "0")}`;
        const newProj = await prisma.project.create({
          data: {
            code: createdProjectCode,
            quotationId: payment.quotationId,
            clientId: clientUser.id,
            brandName: payment.quotation.brandName,
            title: `${payment.quotation.serviceTitle} — ${payment.quotation.brandName}`,
            serviceCategory: payment.quotation.serviceTitle,
            briefFinal: payment.quotation.scopeBrief,
            totalValue: payment.quotation.totalAmount,
            progressPct: 10,
            status: "berjalan",
            paymentStatus: "dp_verified",
            ndaEnabled: payment.quotation.ndaEnabled,
            deadlineAt: payment.quotation.targetDeadline ?? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            milestones: {
              create: DEFAULT_MILESTONES.map((title, idx) => ({
                stepOrder: idx + 1,
                title,
                isCompleted: idx === 0,
                completedAt: idx === 0 ? new Date() : null,
              })),
            },
          },
        });
        linkedProjectId = newProj.id;
      }

      await prisma.quotation.update({
        where: { id: payment.quotationId },
        data: { status: "verified" },
      });
    } else if (payment.termType === "pelunasan" && linkedProjectId) {
      await prisma.project.update({
        where: { id: linkedProjectId },
        data: { paymentStatus: "paid_full", status: "selesai", progressPct: 100 },
      });
      await prisma.designerIncentive.updateMany({
        where: { projectId: linkedProjectId, status: "menunggu_lunas" },
        data: { status: "siap_cair" },
      });
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "verified",
        receiptNumber,
        projectId: linkedProjectId,
        verifiedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action:
          payment.termType === "dp"
            ? `Memverifikasi DP 50% ${payment.code}, menerbitkan ${receiptNumber} & mengaktifkan proyek`
            : `Memverifikasi pelunasan 100% ${payment.code} & membuka Master File .ZIP`,
        entityCode: receiptNumber,
      },
    });

    return NextResponse.json({
      ok: true,
      payment: updatedPayment,
      receiptNumber,
      clientEmail: payment.quotation.clientEmail,
      generatedTempPassword,
      createdProjectCode,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memverifikasi pembayaran." }, { status: 500 });
  }
}
