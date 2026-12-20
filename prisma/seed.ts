import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

/**
 * Clean Production Zero-Data Seed:
 * - Creates ONLY the 4 initial internal staff accounts (Admin, Creative Director,
 *   and 2 Designers) plus default Studio Settings so the team can log in and start from 0.
 * - All operational tables (leads, quotations, clients, projects, payments, files,
 *   revisions, meetings, incentives, portfolios, articles, services, audit logs)
 *   intentionally start at 0.
 */
async function main() {
  const adminHash = await hashPassword(
    process.env.SEED_ADMIN_PASSWORD || "EfikaAdmin2026!",
  );
  const studioHash = await hashPassword(
    process.env.SEED_STUDIO_PASSWORD || "EfikaStudio2026!",
  );
  const designerHash = await hashPassword(
    process.env.SEED_DESIGNER_PASSWORD || "EfikaDesign2026!",
  );

  const staffAccounts = [
    {
      email: "admin@efikacreative.id",
      passwordHash: adminHash,
      fullName: "Admin Efika Creative",
      phoneWa: "+62 813-8267-0872",
      role: "admin" as const,
    },
    {
      email: "studio@efikacreative.id",
      passwordHash: studioHash,
      fullName: "Creative Director Efika",
      phoneWa: "+62 813-8267-0873",
      role: "creative_director" as const,
    },
    {
      email: "designer1@efikacreative.id",
      passwordHash: designerHash,
      fullName: "Arif Pratama",
      phoneWa: "+62 813-8267-0874",
      role: "designer" as const,
    },
    {
      email: "designer2@efikacreative.id",
      passwordHash: designerHash,
      fullName: "Nadia Rahma",
      phoneWa: "+62 813-8267-0875",
      role: "designer" as const,
    },
  ];

  for (const account of staffAccounts) {
    await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        ...account,
        companyName: "Efika Creative Studio",
        mustChangePassword: false,
        isActive: true,
      },
    });
  }

  await prisma.studioSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  console.log(
    "Clean production seed complete: 4 staff accounts initialized (all operational data = 0).",
  );
}

main()
  .catch((err) => {
    console.error("Prisma seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
