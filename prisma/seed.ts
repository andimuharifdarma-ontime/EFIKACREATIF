import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

/**
 * Clean Production Zero-Data Seed:
 * - Creates ONLY the 2 initial internal staff accounts (Admin & Creative Director)
 *   and default Studio Settings so the team can log in and start from 0.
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

  await prisma.user.upsert({
    where: { email: "admin@efikacreative.id" },
    update: {},
    create: {
      email: "admin@efikacreative.id",
      passwordHash: adminHash,
      fullName: "Admin Efika Creative",
      phoneWa: "+62 813-8267-0872",
      companyName: "Efika Creative Studio",
      role: "admin",
      mustChangePassword: false,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "studio@efikacreative.id" },
    update: {},
    create: {
      email: "studio@efikacreative.id",
      passwordHash: studioHash,
      fullName: "Creative Director Efika",
      phoneWa: "+62 813-8267-0872",
      companyName: "Efika Creative Studio",
      role: "creative_director",
      mustChangePassword: false,
      isActive: true,
    },
  });

  await prisma.studioSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  console.log(
    "Clean production seed complete: 2 staff accounts initialized (all operational data = 0).",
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
