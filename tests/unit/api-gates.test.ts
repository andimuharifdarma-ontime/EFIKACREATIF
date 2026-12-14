import { describe, expect, it } from "vitest";
import { GET as downloadMasterGet } from "@/app/api/projects/[id]/download-master/route";
import { GET as pdfGet } from "@/app/api/pdf/[type]/[code]/route";

describe("Security & Business API Route Gates", () => {
  it("blocks unauthenticated master file download with HTTP 401", async () => {
    const req = new Request("http://localhost:3000/api/projects/prj-1/download-master");
    const res = await downloadMasterGet(req, {
      params: Promise.resolve({ id: "prj-1" }),
    });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("UNAUTHORIZED");
  });

  it("rejects invalid PDF document types with HTTP 400", async () => {
    const req = new Request("http://localhost:3000/api/pdf/hack/QT-2026-001");
    const res = await pdfGet(req, {
      params: Promise.resolve({ type: "hack", code: "QT-2026-001" }),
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

  it("returns HTTP 404 when requesting PDF for a non-existent document code", async () => {
    const req = new Request("http://localhost:3000/api/pdf/invoice/INV-NOT-FOUND");
    const res = await pdfGet(req, {
      params: Promise.resolve({ type: "invoice", code: "INV-NOT-FOUND" }),
    });
    expect(res.status).toBe(404);
  });
});
