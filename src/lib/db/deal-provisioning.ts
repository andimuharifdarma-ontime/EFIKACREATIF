import { randomInt } from "crypto";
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

export interface DealProvisioningInput {
  id: string;
  code: string;
  clientName: string;
  brandName: string;
  clientEmail: string;
  clientWa: string;
  serviceTitle: string;
  scopeBrief: string;
  totalAmount: number;
  targetDeadline?: Date | null;
  ndaEnabled: boolean;
}

export async function ensureClientAccountAndProject(
  quotation: DealProvisioningInput,
) {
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
            deadlineAt: quotation.targetDeadline ?? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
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
