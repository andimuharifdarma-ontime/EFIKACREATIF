import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import { readStoredFile } from "@/lib/storage/files";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }

  const record = await prisma.uploadedFile.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }

  if (!record.isPublic) {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }

    if (session.role === "client" && record.projectId) {
      const project = await prisma.project.findUnique({
        where: { id: record.projectId },
        select: { clientId: true, paymentStatus: true },
      });
      if (!project || project.clientId !== session.userId) {
        return NextResponse.json({ error: "Akses berkas ditolak." }, { status: 403 });
      }
      if (record.category === "master_zip" && project.paymentStatus !== "paid_full") {
        return NextResponse.json(
          {
            error: "MASTER_FILE_LOCKED",
            message: "Berkas Master .ZIP terkunci sampai pelunasan 100% terverifikasi.",
          },
          { status: 403 },
        );
      }
    } else if (record.category === "master_zip" && session.role === "client") {
      return NextResponse.json({ error: "Akses berkas ditolak." }, { status: 403 });
    }
  }

  const isInline =
    record.mimeType.startsWith("image/") || record.mimeType === "application/pdf";

  const stored = await readStoredFile(record.storageKey, {
    downloadFilename: record.originalName,
    inline: isInline,
  });
  if (!stored) {
    return NextResponse.json({ error: "Berkas fisik tidak ditemukan." }, { status: 404 });
  }

  if (stored.redirectUrl) {
    return NextResponse.redirect(stored.redirectUrl);
  }

  const disposition = isInline ? "inline" : "attachment";

  return new NextResponse(new Uint8Array(stored.buffer!), {
    status: 200,
    headers: {
      "Content-Type": record.mimeType,
      "Content-Disposition": `${disposition}; filename="${record.originalName.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": record.isPublic
        ? "public, max-age=3600"
        : "private, no-store",
    },
  });
}
