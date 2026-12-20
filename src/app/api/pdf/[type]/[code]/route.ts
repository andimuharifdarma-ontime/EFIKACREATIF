import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { formatRupiah } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ type: string; code: string }> },
) {
  const { type, code } = await context.params;
  const dealTokenQuery = new URL(request.url).searchParams.get("token")?.trim() || "";
  if (type !== "quotation" && type !== "receipt" && type !== "invoice") {
    return NextResponse.json({ error: "Jenis dokumen tidak valid." }, { status: 400 });
  }
  const safeCode = code.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
  if (!safeCode) {
    return NextResponse.json({ error: "Kode dokumen tidak valid." }, { status: 400 });
  }
  const docType =
    type === "quotation" ? "QUOTATION" : type === "receipt" ? "KUITANSI DP 50%" : "INVOICE LUNAS";

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const qt = await prisma.quotation.findFirst({
    where: { OR: [{ code: safeCode }, { dealToken: safeCode }] },
  });
  let pay = await prisma.payment.findFirst({
    where: { OR: [{ receiptNumber: safeCode }, { code: safeCode }] },
    include: { quotation: true },
  });

  let fallbackProject = null;
  if (!qt && !pay) {
    const projectCode = safeCode.replace(/^(INV|KWT)-/i, "");
    fallbackProject = await prisma.project.findFirst({
      where: { OR: [{ code: safeCode }, { code: projectCode }] },
      include: {
        quotation: true,
        payments: { orderBy: { createdAt: "desc" } },
      },
    });
    if (fallbackProject?.payments.length) {
      const preferred =
        fallbackProject.payments.find((p) =>
          type === "invoice" ? p.termType === "pelunasan" : p.termType === "dp",
        ) ?? fallbackProject.payments[0];
      if (preferred && fallbackProject.quotation) {
        pay = { ...preferred, quotation: fallbackProject.quotation };
      }
    }
  }

  const activeQt = qt ?? pay?.quotation ?? fallbackProject?.quotation ?? null;
  if (!activeQt) {
    return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  }

  // Authorize: matching unguessable dealToken OR authenticated staff/owner session
  const tokenMatches =
    Boolean(activeQt.dealToken) &&
    (safeCode === activeQt.dealToken || dealTokenQuery === activeQt.dealToken);

  if (!tokenMatches) {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { error: "Autentikasi diperlukan untuk mengunduh dokumen ini." },
        { status: 401 },
      );
    }
    const isStaff =
      session.role === "admin" ||
      session.role === "designer" ||
      session.role === "creative_director";
    if (!isStaff && activeQt.clientEmail.toLowerCase() !== session.email.toLowerCase()) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin mengakses dokumen ini." },
        { status: 403 },
      );
    }
  }
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.11, 0.11, 0.12);
  const muted = rgb(0.38, 0.36, 0.34);
  const coral = rgb(1, 0.27, 0.2);

  page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: ink });
  page.drawText("EFIKA CREATIVE STUDIO", { x: 48, y: 802, size: 16, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Good Journey is By Design · Bandung, Indonesia", {
    x: 48,
    y: 782,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.75, 0.73, 0.7),
  });
  page.drawText(docType, { x: 390, y: 796, size: 13, font: fontBold, color: coral });

  let y = 720;
  const drawRow = (label: string, value: string, bold = false) => {
    page.drawText(label, { x: 48, y, size: 10, font: fontRegular, color: muted });
    page.drawText(value, { x: 220, y, size: 10.5, font: bold ? fontBold : fontRegular, color: ink });
    y -= 24;
  };

  drawRow("Nomor Dokumen", safeCode, true);
  drawRow("Tanggal Terbit", new Date().toLocaleDateString("id-ID"));
  drawRow("Klien / Brand", `${activeQt.clientName} (${activeQt.brandName})`, true);
  drawRow("Email Terdaftar", activeQt.clientEmail);
  drawRow("Layanan", activeQt.serviceTitle);
  drawRow("Status NDA", activeQt.ndaEnabled ? "NDA Privat Aktif" : "Publikasi Portofolio Diizinkan");

  y -= 10;
  page.drawLine({ start: { x: 48, y }, end: { x: 547, y }, thickness: 1, color: rgb(0.88, 0.85, 0.82) });
  y -= 28;

  if (type === "quotation") {
    drawRow("Total Nilai Kesepakatan", formatRupiah(activeQt.totalAmount), true);
    drawRow("Termin 1 — DP 50%", formatRupiah(activeQt.dpAmount), true);
    drawRow("Termin 2 — Pelunasan 50%", formatRupiah(activeQt.totalAmount - activeQt.dpAmount));
  } else if (pay) {
    drawRow("Nominal Pembayaran", formatRupiah(pay.amount), true);
    drawRow("Metode Pembayaran", pay.method.toUpperCase());
    drawRow("Status Verifikasi", pay.status === "verified" ? "TERVERIFIKASI SAH" : pay.status.toUpperCase(), true);
  }

  y -= 20;
  page.drawText("Dokumen resmi diterbitkan oleh Efika Creative Studio.", {
    x: 48,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });

  const bytes = await pdf.save();
  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Efika-${type}-${safeCode}.pdf"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
