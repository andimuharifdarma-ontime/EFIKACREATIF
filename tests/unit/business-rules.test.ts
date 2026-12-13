import { describe, expect, it } from "vitest";
import {
  calculateDesignerIncentive,
  canDownloadMasterFile,
  canPlotDesignerPic,
  canPublishPortfolio,
  requiresForcePasswordChange,
  shouldAutoCreateClientAccount,
  sortStudioProjectsByUrgency,
} from "@/lib/domain/business-rules";
import { buildConsultationWaMessage, buildWhatsAppUrl } from "@/lib/utils";

describe("Efika Creative Core Business Rules (Review Focus & PRD)", () => {
  it("blocks master file download until progress is 100% AND payment is paid_full", () => {
    expect(
      canDownloadMasterFile({ progressPct: 80, paymentStatus: "dp_verified" }).allowed,
    ).toBe(false);
    expect(
      canDownloadMasterFile({ progressPct: 100, paymentStatus: "dp_verified" }).allowed,
    ).toBe(false);
    expect(
      canDownloadMasterFile({ progressPct: 90, paymentStatus: "paid_full" }).allowed,
    ).toBe(false);
    expect(
      canDownloadMasterFile({ progressPct: 100, paymentStatus: "paid_full" }).allowed,
    ).toBe(true);
  });

  it("enforces NDA Guard when publishing projects to public portfolio (NFR-06)", () => {
    expect(canPublishPortfolio({ ndaEnabled: true, status: "selesai" }).allowed).toBe(false);
    expect(canPublishPortfolio({ ndaEnabled: false, status: "berjalan" }).allowed).toBe(false);
    expect(canPublishPortfolio({ ndaEnabled: false, status: "selesai" }).allowed).toBe(true);
  });

  it("auto-creates client account ONLY on DP verification for new clients (never on pelunasan)", () => {
    expect(shouldAutoCreateClientAccount("dp", false)).toBe(true);
    expect(shouldAutoCreateClientAccount("dp", true)).toBe(false);
    expect(shouldAutoCreateClientAccount("pelunasan", false)).toBe(false);
    expect(shouldAutoCreateClientAccount("pelunasan", true)).toBe(false);
  });

  it("forces first-login password change when mustChangePassword is true (D-05)", () => {
    expect(requiresForcePasswordChange({ mustChangePassword: true })).toBe(true);
    expect(requiresForcePasswordChange({ mustChangePassword: false })).toBe(false);
  });

  it("calculates Rupiah designer incentive accurately (FR-10)", () => {
    expect(calculateDesignerIncentive(5_500_000, 25)).toBe(1_375_000);
    expect(calculateDesignerIncentive(7_000_000, 25)).toBe(1_750_000);
    expect(() => calculateDesignerIncentive(1_000_000, 120)).toThrow(RangeError);
  });

  it("restricts PIC plotting exclusively to Creative Director", () => {
    expect(canPlotDesignerPic("creative_director")).toBe(true);
    expect(canPlotDesignerPic("designer")).toBe(false);
    expect(canPlotDesignerPic("admin")).toBe(false);
    expect(canPlotDesignerPic("client")).toBe(false);
  });

  it("sorts active studio projects by earliest deadline first and puts completed last", () => {
    const sorted = sortStudioProjectsByUrgency([
      { id: "done", deadlineAt: "2026-12-01T00:00:00Z", status: "selesai" },
      { id: "later", deadlineAt: "2026-12-20T00:00:00Z", status: "berjalan" },
      { id: "urgent", deadlineAt: "2026-12-13T00:00:00Z", status: "revisi" },
    ]);
    expect(sorted.map((p) => p.id)).toEqual(["urgent", "later", "done"]);
  });

  it("builds pre-filled WhatsApp consultation URL targeting official admin phone", () => {
    const msg = buildConsultationWaMessage({
      picName: "Andi Pratama",
      brandName: "Kopi Senja Roastery",
      email: "andi@kopisenja.id",
      phoneWa: "+62 812-3456-7890",
      serviceCategory: "Visual Brand Identity",
      targetDuration: "2 - 3 Minggu",
      budgetRange: "Rp 4.500.000 - Rp 6.000.000",
      briefSummary: "Rebranding logo & kemasan pouch 250g.",
    });
    const url = buildWhatsAppUrl(msg, "6281382670872");
    expect(url.startsWith("https://wa.me/6281382670872?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Kopi Senja Roastery");
  });
});
