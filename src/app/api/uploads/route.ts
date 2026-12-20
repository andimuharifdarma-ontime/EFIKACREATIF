import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  PUBLIC_UPLOAD_CATEGORIES,
  sanitizeCategory,
  storeUploadedBuffer,
} from "@/lib/storage/files";
import {
  checkPublicUploadRateLimit,
  checkStorageQuota,
  getUploadClientIp,
} from "@/lib/storage/upload-guard";

export async function POST(request: Request) {
  try {
    const prisma = getPrisma();
    if (!prisma) {
      return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawCategory = String(formData.get("category") || "general");
    const category = sanitizeCategory(rawCategory);
    const dealToken = String(formData.get("dealToken") || "").trim();
    const projectId = String(formData.get("projectId") || "").trim() || null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            "Ukuran file harus antara 1 byte hingga 4 MB. Untuk file berukuran besar, gunakan tautan Google Drive atau Figma.",
        },
        { status: 400 },
      );
    }

    const mimeType = file.type || "application/octet-stream";
    if (!ALLOWED_UPLOAD_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Format file tidak didukung. Gunakan PNG, JPG, WEBP, PDF, atau ZIP." },
        { status: 400 },
      );
    }

    const session = await getCurrentSession();

    // Authorization per upload category
    if (category === "brief_attachment") {
      if (!session) {
        const rate = checkPublicUploadRateLimit(getUploadClientIp(request));
        if (!rate.allowed) {
          return NextResponse.json(
            {
              error: `Terlalu banyak unggahan dalam waktu singkat. Coba lagi dalam ${Math.ceil(rate.retryAfterSeconds / 60)} menit.`,
            },
            { status: 429 },
          );
        }
      }
    } else if (category === "payment_proof" && dealToken) {
      if (!session) {
        const rate = checkPublicUploadRateLimit(getUploadClientIp(request));
        if (!rate.allowed) {
          return NextResponse.json(
            {
              error: `Terlalu banyak unggahan dalam waktu singkat. Coba lagi dalam ${Math.ceil(rate.retryAfterSeconds / 60)} menit.`,
            },
            { status: 429 },
          );
        }
      }
      const validDeal = await prisma.quotation.findUnique({ where: { dealToken } });
      if (!validDeal) {
        return NextResponse.json({ error: "Tautan penawaran tidak valid." }, { status: 403 });
      }
    } else {
      if (!session) {
        return NextResponse.json(
          { error: "Silakan login terlebih dahulu untuk mengunggah berkas." },
          { status: 401 },
        );
      }
      if (
        (category === "master_zip" ||
          category === "design_preview" ||
          category === "portfolio_cover" ||
          category === "article_cover" ||
          category === "service_cover" ||
          category === "qris") &&
        session.role === "client"
      ) {
        return NextResponse.json({ error: "Akses unggah ditolak." }, { status: 403 });
      }
    }

    // Hard-cap total storage (8.5 GB dari kuota gratis 10 GB R2)
    const storageSum = await prisma.uploadedFile.aggregate({
      _sum: { sizeBytes: true },
    });
    const quota = checkStorageQuota(storageSum._sum.sizeBytes ?? 0, file.size);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error:
            "Kapasitas penyimpanan studio mencapai batas aman gratis (8,5 GB). Hubungi Admin untuk membersihkan file lama atau gunakan tautan Google Drive.",
        },
        { status: 507 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { storageKey } = await storeUploadedBuffer({
      buffer,
      originalName: file.name,
      mimeType,
      category,
    });

    const isPublic = PUBLIC_UPLOAD_CATEGORIES.has(category);
    const record = await prisma.uploadedFile.create({
      data: {
        originalName: file.name,
        mimeType,
        sizeBytes: file.size,
        storageKey,
        category,
        isPublic,
        projectId,
        uploadedById: session?.userId ?? null,
      },
    });

    return NextResponse.json({
      id: record.id,
      url: `/api/files/${record.id}`,
      fileName: record.originalName,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes,
      storageKey: record.storageKey,
    });
  } catch {
    return NextResponse.json({ error: "Gagal mengunggah berkas." }, { status: 500 });
  }
}
