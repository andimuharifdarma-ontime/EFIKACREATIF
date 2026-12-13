import { NextResponse } from "next/server";
import { SEED_PROJECTS } from "@/lib/data/seed-projects-ops";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const safeId = id.replace(/[^A-Za-z0-9-_]/g, "").slice(0, 48);
  if (!safeId) {
    return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
  }

  // Defense-in-depth: in Production mode (Supabase configured), enforce session auth
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Silakan login untuk mengunduh master file." },
        { status: 401 },
      );
    }
  }

  const project = SEED_PROJECTS.find((p) => p.id === safeId || p.code === safeId);

  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  const gate = canDownloadMasterFile(project);
  if (!gate.allowed) {
    return NextResponse.json(
      {
        error: "MASTER_FILE_LOCKED",
        message: gate.reason,
        progressPct: project.progressPct,
        paymentStatus: project.paymentStatus,
      },
      { status: 403 },
    );
  }

  const manifest = [
    `EFIKA CREATIVE — PAKET SERAH TERIMA MASTER FILE`,
    `================================================`,
    `Kode Proyek : ${project.code}`,
    `Judul       : ${project.title}`,
    `Brand Klien : ${project.brandName}`,
    `Status      : 100% SELESAI & LUNAS TERVERIFIKASI`,
    ``,
    `Tautan Aset Resmi:`,
    `- Figma Design System : ${project.figmaMasterUrl ?? "-"}`,
    `- Google Drive Final  : ${project.driveFinalUrl ?? "-"}`,
    ``,
    `Terima kasih telah mempercayakan perjalanan brand Anda bersama Efika Creative.`,
  ].join("\n");

  return new NextResponse(manifest, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${project.code}_Master_Delivery_Package.txt"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
