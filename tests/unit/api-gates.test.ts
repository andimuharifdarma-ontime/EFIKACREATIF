import { describe, expect, it } from "vitest";
import { GET as downloadMasterGet } from "@/app/api/projects/[id]/download-master/route";
import { GET as pdfGet } from "@/app/api/pdf/[type]/[code]/route";

describe("Security & Business API Route Gates", () => {
  it("blocks master file download with HTTP 403 when project is <100% or unpaid", async () => {
    const req = new Request("http://localhost:3000/api/projects/prj-ks-02/download-master");
    const res = await downloadMasterGet(req, {
      params: Promise.resolve({ id: "prj-ks-02" }),
    });
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe("MASTER_FILE_LOCKED");
  });

  it("allows master file download with HTTP 200 when project is 100% and paid_full", async () => {
    const req = new Request("http://localhost:3000/api/projects/prj-sc-00/download-master");
    const res = await downloadMasterGet(req, {
      params: Promise.resolve({ id: "prj-sc-00" }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    const body = await res.text();
    expect(body).toContain("PRJ-SC-00");
    expect(body).toContain("100% SELESAI & LUNAS TERVERIFIKASI");
  });

  it("rejects invalid PDF document types with HTTP 400", async () => {
    const req = new Request("http://localhost:3000/api/pdf/hack/QT-2026-041");
    const res = await pdfGet(req, {
      params: Promise.resolve({ type: "hack", code: "QT-2026-041" }),
    });
    expect(res.status).toBe(400);
  });

  it("rejects empty/unsanitized PDF codes with HTTP 400", async () => {
    const req = new Request("http://localhost:3000/api/pdf/quotation/!!!");
    const res = await pdfGet(req, {
      params: Promise.resolve({ type: "quotation", code: "!!!" }),
    });
    expect(res.status).toBe(400);
  });

  it("generates a real PDF buffer for valid quotation/receipt/invoice requests", async () => {
    const req = new Request("http://localhost:3000/api/pdf/invoice/INV-2026-034");
    const res = await pdfGet(req, {
      params: Promise.resolve({ type: "invoice", code: "INV-2026-034" }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("application/pdf");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(500);
    // PDF header magic bytes: %PDF
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe("%PDF");
  });
});
