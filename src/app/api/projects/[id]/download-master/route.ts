import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { readStoredFile } from "@/lib/storage/files";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const shouldRedirectDownload = new URL(request.url).searchParams.get("download") === "1";
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const prisma = getPrisma();

  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Silakan login terlebih dahulu." },
      { status: 401 },
    );
  }

  const project = await prisma.project.findFirst({
    where: { OR: [{ id: safeId }, { code: safeId }] },
    include: {
      files: {
        where: { isMaster: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  const isStaff =
    session.role === "admin" ||
    session.role === "designer" ||
    session.role === "creative_director";

  if (!isStaff && project.clientId !== session.userId) {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Anda tidak memiliki akses ke berkas proyek ini." },
      { status: 403 },
    );
  }

  if (!canDownloadMasterFile(project).allowed) {
    return NextResponse.json(
      {
        error: "MASTER_FILE_LOCKED",
        message:
          "Akses Master File (.ZIP) terkunci hingga pelunasan 100% terverifikasi oleh Admin Efika Creative.",
        paymentStatus: project.paymentStatus,
      },
      { status: 403 },
    );
  }

  const masterFile = project.files[0];
  if (masterFile?.fileUrl) {
    if (shouldRedirectDownload) {
      return NextResponse.redirect(new URL(masterFile.fileUrl, request.url));
    }
    return NextResponse.json({
      unlocked: true,
      projectCode: project.code,
      downloadUrl: masterFile.fileUrl,
      fileName: masterFile.fileName || `${project.code}-master.zip`,
      figmaUrl: project.figmaMasterUrl,
      driveUrl: project.driveFinalUrl,
    });
  }

  if (project.masterZipKey) {
    const stored = await readStoredFile(project.masterZipKey);
    if (stored?.redirectUrl) {
      if (shouldRedirectDownload) {
        return NextResponse.redirect(new URL(stored.redirectUrl, request.url));
      }
      return NextResponse.json({
        unlocked: true,
        projectCode: project.code,
        downloadUrl: stored.redirectUrl,
        figmaUrl: project.figmaMasterUrl,
        driveUrl: project.driveFinalUrl,
      });
    }
  }

  return NextResponse.json({
    unlocked: true,
    projectCode: project.code,
    figmaUrl: project.figmaMasterUrl,
    driveUrl: project.driveFinalUrl,
    message:
      "Pelunasan 100% terverifikasi. Berkas master siap diunduh segera setelah Tim Desain mengunggah arsip final.",
  });
}
