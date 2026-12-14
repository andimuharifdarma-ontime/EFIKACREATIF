import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

async function main() {
  const defaultPass = await hashPassword("EfikaDemo2026!");
  const tempPass = await hashPassword("EFK-8492-TMP");

  const admin = await prisma.user.upsert({
    where: { email: "admin@efikacreative.id" },
    update: {},
    create: {
      email: "admin@efikacreative.id",
      passwordHash: defaultPass,
      fullName: "Bagus Vilio",
      phoneWa: "6281382670872",
      companyName: "Efika Creative",
      role: "admin",
      mustChangePassword: false,
    },
  });

  const director = await prisma.user.upsert({
    where: { email: "ihsan@efikacreative.id" },
    update: {},
    create: {
      email: "ihsan@efikacreative.id",
      passwordHash: defaultPass,
      fullName: "Ihsan Nuruddin",
      phoneWa: "6281211002200",
      companyName: "Efika Creative",
      role: "creative_director",
      mustChangePassword: false,
    },
  });

  const designer = await prisma.user.upsert({
    where: { email: "raka@efikacreative.id" },
    update: {},
    create: {
      email: "raka@efikacreative.id",
      passwordHash: defaultPass,
      fullName: "Raka Pratama",
      phoneWa: "6281233445566",
      companyName: "Efika Creative",
      role: "designer",
      mustChangePassword: false,
    },
  });

  const clientAndi = await prisma.user.upsert({
    where: { email: "andi@kopisenja.id" },
    update: {},
    create: {
      email: "andi@kopisenja.id",
      passwordHash: defaultPass,
      fullName: "Andi Pratama",
      phoneWa: "6281288001122",
      companyName: "Kopi Senja Roastery",
      role: "client",
      mustChangePassword: false,
    },
  });

  await prisma.user.upsert({
    where: { email: "siti@dapoerrasa.id" },
    update: {},
    create: {
      email: "siti@dapoerrasa.id",
      passwordHash: tempPass,
      fullName: "Siti Rahma",
      phoneWa: "6281399004455",
      companyName: "Dapoer Rasa",
      role: "client",
      mustChangePassword: true,
    },
  });

  const quotation = await prisma.quotation.upsert({
    where: { code: "QT-2026-041" },
    update: {},
    create: {
      code: "QT-2026-041",
      dealToken: "efk-kopi-senja-2026",
      clientName: "Andi Pratama",
      brandName: "Kopi Senja Roastery",
      clientEmail: "andi@kopisenja.id",
      clientWa: "6281288001122",
      serviceTitle: "Visual Brand Identity & Kemasan Pouch",
      scopeBrief: "Rebranding logo utama, panduan warna, dan kemasan pouch 250g & 1kg.",
      deliverables: ["Logo Utama", "Brand Guideline PDF", "Kemasan Pouch CMYK"],
      totalAmount: 7000000,
      dpAmount: 3500000,
      ndaEnabled: false,
      status: "verified",
      sopAcceptedAt: new Date("2026-12-05T10:00:00+07:00"),
      expiresAt: new Date("2026-12-30T23:59:59+07:00"),
    },
  });

  await prisma.project.upsert({
    where: { code: "PRJ-KS-02" },
    update: {},
    create: {
      code: "PRJ-KS-02",
      quotationId: quotation.id,
      clientId: clientAndi.id,
      picDesignerId: designer.id,
      brandName: "Kopi Senja Roastery",
      title: "Rebranding Logo & Kemasan Pouch Kopi Senja",
      serviceCategory: "Visual Brand Identity",
      briefFinal: "Nuansa hangat editorial yang mudah dikenali di rak retail modern.",
      totalValue: 7000000,
      progressPct: 80,
      status: "revisi",
      paymentStatus: "dp_verified",
      ndaEnabled: false,
      deadlineAt: new Date("2026-12-14T18:00:00+07:00"),
    },
  });

  await prisma.project.upsert({
    where: { code: "PRJ-SC-00" },
    update: {},
    create: {
      code: "PRJ-SC-00",
      clientId: clientAndi.id,
      picDesignerId: designer.id,
      brandName: "Solstice Coffee",
      title: "Brand Identity Refresh Solstice Coffee Roastery",
      serviceCategory: "Visual Brand Identity",
      briefFinal: "Refresh logo, guideline tipografi, dan kemasan seasonal blend siap cetak.",
      totalValue: 5500000,
      progressPct: 100,
      status: "selesai",
      paymentStatus: "paid_full",
      ndaEnabled: false,
      deadlineAt: new Date("2026-12-01T18:00:00+07:00"),
      figmaMasterUrl: "https://www.figma.com/design/sgdT05T5jcxNTThXyTSOVU/EFIKA-CREATIF",
      driveFinalUrl: "https://drive.google.com/drive/folders/efika-solstice-final",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      actorName: admin.fullName,
      role: admin.role,
      action: "Inisialisasi seed PostgreSQL Efika Creative selesai",
      entityCode: director.email,
    },
  });

  console.log("Seed PostgreSQL Efika Creative berhasil.");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
