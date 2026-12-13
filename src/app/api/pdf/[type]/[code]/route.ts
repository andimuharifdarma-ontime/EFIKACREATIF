import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { SEED_PAYMENTS, SEED_QUOTATIONS } from "@/lib/data/seed-accounts-sales";
import { formatRupiah } from "@/lib/utils";

const VALID_TYPES = new Set(["quotation", "receipt", "invoice"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ type: string; code: string }> },
) {
  const { type, code } = await context.params;
  if (!VALID_TYPES.has(type)) {
    return NextResponse.json({ error: "Jenis dokumen PDF tidak valid." }, { status: 400 });
  }

  const safeCode = code.replace(/[^A-Za-z0-9-_]/g, "").slice(0, 40);
  if (!safeCode) {
    return NextResponse.json({ error: "Kode dokumen tidak valid." }, { status: 400 });
  }
  const qt = SEED_QUOTATIONS.find((q) => q.code === safeCode) ?? SEED_QUOTATIONS[0];
  const pay =
    SEED_PAYMENTS.find((p) => p.receiptNumber === safeCode || p.code === safeCode) ??
    SEED_PAYMENTS[2];

  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.11, 0.11, 0.12);
  const coral = rgb(1, 0.27, 0.2);
  const muted = rgb(0.45, 0.43, 0.41);

  const heading =
    type === "quotation"
      ? "PROPOSAL PENAWARAN (QUOTATION)"
      : type === "receipt"
        ? "KUITANSI PEMBAYARAN DP 50%"
        : "INVOICE PELUNASAN 100% (LUNAS)";

  page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.125, 0.125, 0.125) });
  page.drawText("efika creative", { x: 48, y: 794, size: 22, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Good Journey is By Design  |  efikacreativestudio@gmail.com", {
    x: 48,
    y: 775,
    size: 9,
    font: fontReg,
    color: rgb(0.82, 0.8, 0.78),
  });

  page.drawText(heading, { x: 48, y: 716, size: 15, font: fontBold, color: coral });
  page.drawText(`Nomor Dokumen: ${safeCode}`, { x: 48, y: 696, size: 10, font: fontReg, color: muted });

  const lines: Array<[string, string]> =
    type === "quotation"
      ? [
          ["Klien / Brand", `${qt.clientName} (${qt.brandName})`],
          ["Email Terdaftar", qt.clientEmail],
          ["Layanan", qt.serviceTitle],
          ["Total Kesepakatan", formatRupiah(qt.totalAmount)],
          ["Uang Muka (DP 50%)", formatRupiah(qt.dpAmount)],
          ["Opsi Kerahasiaan (NDA)", qt.ndaEnabled ? "Aktif (Karya Privat)" : "Standar (Boleh Portofolio)"],
        ]
      : [
          ["Klien / Brand", `${pay.clientName} (${pay.brandName})`],
          ["Kode Transaksi", pay.code],
          ["Referensi Penawaran", pay.quotationCode],
          ["Nominal Terverifikasi", formatRupiah(pay.amount)],
          ["Metode Pembayaran", pay.method.toUpperCase()],
          ["Status", type === "invoice" ? "LUNAS 100% - MASTER FILE TERBUKA" : "DP 50% TERVERIFIKASI - PROYEK BERJALAN"],
        ];

  let y = 656;
  for (const [label, value] of lines) {
    page.drawText(label, { x: 48, y, size: 10, font: fontBold, color: muted });
    page.drawText(value, { x: 210, y, size: 11, font: fontReg, color: ink });
    page.drawLine({
      start: { x: 48, y: y - 10 },
      end: { x: 547, y: y - 10 },
      thickness: 0.6,
      color: rgb(0.89, 0.87, 0.84),
    });
    y -= 32;
  }

  page.drawText("Ringkasan SOP Layanan Efika Creative:", {
    x: 48,
    y: y - 16,
    size: 11,
    font: fontBold,
    color: ink,
  });
  const sopPoints = [
    "1. Pengerjaan resmi dimulai setelah persetujuan SOP dan verifikasi pembayaran DP 50%.",
    "2. Seluruh draft pratinjau (View-Only) dan catatan revisi terdokumentasi langsung di Portal Klien.",
    "3. Berkas Master mentahan (.ZIP, AI, EPS, PDF CMYK, Figma/Drive) dibuka setelah pelunasan 100%.",
  ];
  let sy = y - 36;
  for (const pt of sopPoints) {
    page.drawText(pt, { x: 48, y: sy, size: 9.5, font: fontReg, color: muted });
    sy -= 18;
  }

  page.drawText("Dokumen ini diterbitkan otomatis oleh Sistem Terintegrasi Efika Creative.", {
    x: 48,
    y: 48,
    size: 8.5,
    font: fontReg,
    color: muted,
  });

  const pdfBytes = await doc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Efika_${type}_${safeCode}.pdf"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
