import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { PrismaClient } from "@prisma/client";
import { hashSecretToken, verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { loadRoleScopedWorkspace } from "@/lib/db/workspace-mapper";
import {
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
  normalizeWhatsAppPhone,
} from "@/lib/utils";
import { middleware } from "@/middleware";

describe("Cloudflare Security Audit Regression Checks", () => {
  it("hashes and verifies 6-digit OTP secrets via hashSecretToken without weakening 8-char password rules", async () => {
    const otp = "482910";
    const hashed = await hashSecretToken(otp);
    expect(hashed).toContain(":");
    expect(await verifyPassword(otp, hashed)).toBe(true);
    expect(await verifyPassword("000000", hashed)).toBe(false);
  });

  it("rejects empty secret token in hashSecretToken", async () => {
    await expect(hashSecretToken("")).rejects.toThrow();
  });

  it("redirects logged-in Designer away from /admin/akun to /studio instead of /login", async () => {
    const token = await signSessionToken({
      userId: "des-1",
      email: "designer1@efikacreative.id",
      fullName: "Arif Pratama",
      role: "designer",
      mustChangePassword: false,
    });
    const req = new NextRequest("http://localhost:3000/admin/akun", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location") || "").pathname).toBe("/studio");
  });

  it("redirects logged-in Client away from /admin to /client", async () => {
    const token = await signSessionToken({
      userId: "cli-1",
      email: "klien@brand.id",
      fullName: "Klien Brand",
      role: "client",
      mustChangePassword: false,
    });
    const req = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location") || "").pathname).toBe("/client");
  });

  it("normalizes Indonesian WhatsApp numbers and builds dynamic wa.me URLs", () => {
    expect(normalizeWhatsAppPhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsAppPhone("+62 813-8267-0872")).toBe("6281382670872");
    expect(formatWhatsAppDisplay("081382670872")).toBe("+62 813-8267-0872");
    expect(buildWhatsAppUrl("Halo", "0819-0000-1111")).toBe(
      "https://wa.me/6281900001111?text=Halo",
    );
  });

  it("prevents excessive data exposure in /api/workspace for Designer role", async () => {
    const paymentFindMany = vi.fn().mockResolvedValue([]);
    const auditFindMany = vi.fn().mockResolvedValue([]);
    const incentiveFindMany = vi.fn().mockResolvedValue([]);
    const serviceFindMany = vi.fn().mockResolvedValue([]);
    const articleFindMany = vi.fn().mockResolvedValue([]);
    const settingFindUnique = vi.fn().mockResolvedValue(null);
    const userFindMany = vi.fn().mockResolvedValue([]);

    const mockPrisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: "des-1",
          fullName: "Arif Pratama",
          email: "designer1@efikacreative.id",
          phoneWa: "+62 813-8267-0874",
          companyName: "Efika Creative Studio",
          role: "designer",
          mustChangePassword: false,
          isActive: true,
        }),
        findMany: userFindMany,
      },
      lead: { findMany: vi.fn().mockResolvedValue([]) },
      quotation: { findMany: vi.fn().mockResolvedValue([]) },
      project: { findMany: vi.fn().mockResolvedValue([]) },
      payment: { findMany: paymentFindMany },
      projectFile: { findMany: vi.fn().mockResolvedValue([]) },
      revision: { findMany: vi.fn().mockResolvedValue([]) },
      meeting: { findMany: vi.fn().mockResolvedValue([]) },
      designerIncentive: { findMany: incentiveFindMany },
      portfolioShowcase: { findMany: vi.fn().mockResolvedValue([]) },
      servicePackage: { findMany: serviceFindMany },
      article: { findMany: articleFindMany },
      studioSetting: { findUnique: settingFindUnique },
      auditLog: { findMany: auditFindMany },
    } as unknown as PrismaClient;

    const payload = await loadRoleScopedWorkspace(mockPrisma, {
      userId: "des-1",
      email: "designer1@efikacreative.id",
      fullName: "Arif Pratama",
      role: "designer",
      mustChangePassword: false,
      exp: Date.now() + 60_000,
    });

    expect(payload.profiles).toHaveLength(1);
    expect(payload.profiles[0]?.id).toBe("des-1");
    expect(paymentFindMany).not.toHaveBeenCalled();
    expect(auditFindMany).not.toHaveBeenCalled();
    expect(serviceFindMany).not.toHaveBeenCalled();
    expect(articleFindMany).not.toHaveBeenCalled();
    expect(settingFindUnique).not.toHaveBeenCalled();
    expect(payload.settings).toBeNull();
    expect(incentiveFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { designerId: "des-1" } }),
    );
  });

  it("prevents unpublished catalog/draft & audit exposure in /api/workspace for Client role", async () => {
    const portfolioFindMany = vi.fn().mockResolvedValue([]);
    const serviceFindMany = vi.fn().mockResolvedValue([]);
    const articleFindMany = vi.fn().mockResolvedValue([]);
    const auditFindMany = vi.fn().mockResolvedValue([]);

    const mockPrisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: "cli-1",
          fullName: "Klien Brand",
          email: "klien@brand.id",
          phoneWa: "08123456789",
          companyName: "Brand Demo",
          role: "client",
          mustChangePassword: false,
          isActive: true,
        }),
        findMany: vi.fn().mockResolvedValue([]),
      },
      lead: { findMany: vi.fn().mockResolvedValue([]) },
      quotation: { findMany: vi.fn().mockResolvedValue([]) },
      project: { findMany: vi.fn().mockResolvedValue([]) },
      payment: { findMany: vi.fn().mockResolvedValue([]) },
      projectFile: { findMany: vi.fn().mockResolvedValue([]) },
      revision: { findMany: vi.fn().mockResolvedValue([]) },
      meeting: { findMany: vi.fn().mockResolvedValue([]) },
      designerIncentive: { findMany: vi.fn().mockResolvedValue([]) },
      portfolioShowcase: { findMany: portfolioFindMany },
      servicePackage: { findMany: serviceFindMany },
      article: { findMany: articleFindMany },
      studioSetting: { findUnique: vi.fn().mockResolvedValue(null) },
      auditLog: { findMany: auditFindMany },
    } as unknown as PrismaClient;

    const payload = await loadRoleScopedWorkspace(mockPrisma, {
      userId: "cli-1",
      email: "klien@brand.id",
      fullName: "Klien Brand",
      role: "client",
      mustChangePassword: false,
      exp: Date.now() + 60_000,
    });

    expect(payload.profiles).toHaveLength(1);
    expect(portfolioFindMany).not.toHaveBeenCalled();
    expect(serviceFindMany).not.toHaveBeenCalled();
    expect(articleFindMany).not.toHaveBeenCalled();
    expect(auditFindMany).not.toHaveBeenCalled();
  });
});
