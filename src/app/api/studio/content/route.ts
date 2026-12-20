import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/rbac";
import { getPrisma } from "@/lib/db/prisma";

const contentActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("publish_portfolio"),
    sourceProjectId: z.string().optional(),
    title: z.string().trim().min(2),
    clientBrand: z.string().trim().min(2),
    industry: z.string().trim().min(2),
    serviceCategory: z.string().trim().min(2),
    styleTag: z.string().trim().default("Editorial Modern"),
    colorTone: z.string().trim().default("Warm Earth"),
    year: z.number().int().min(2020).max(2035).default(2026),
    summary: z.string().trim().min(5),
    challenge: z.string().trim().default(""),
    solution: z.string().trim().default(""),
    deliverables: z.array(z.string()).default([]),
    imageUrl: z.string().optional(),
  }),
  z.object({
    action: z.literal("publish_article"),
    title: z.string().trim().min(4),
    category: z.string().trim().min(2),
    readMinutes: z.number().int().min(1).max(30).default(4),
    excerpt: z.string().trim().min(10),
    body: z.array(z.string().trim().min(5)).min(1),
    imageUrl: z.string().optional(),
  }),
]);

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role === "client") {
    return NextResponse.json(
      { error: "Hanya Tim Desain atau Admin yang dapat memublikasikan konten." },
      { status: 403 },
    );
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = contentActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Konten publikasi tidak valid." }, { status: 400 });
    }

    if (parsed.data.action === "publish_portfolio") {
      // NFR-06 NDA Guard: block publication if linked project has NDA enabled
      if (parsed.data.sourceProjectId) {
        const proj = await prisma.project.findUnique({
          where: { id: parsed.data.sourceProjectId },
        });
        if (proj?.ndaEnabled) {
          return NextResponse.json(
            {
              error: "NDA_LOCKED",
              message:
                "Proyek ini dilindungi NDA klien sehingga tidak dapat dipublikasikan ke portofolio publik.",
            },
            { status: 403 },
          );
        }
      }

      const baseSlug = parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

      const portfolio = await prisma.portfolioShowcase.create({
        data: {
          slug,
          sourceProjectId: parsed.data.sourceProjectId || null,
          title: parsed.data.title,
          clientBrand: parsed.data.clientBrand,
          industry: parsed.data.industry,
          serviceCategory: parsed.data.serviceCategory,
          styleTag: parsed.data.styleTag,
          colorTone: parsed.data.colorTone,
          year: parsed.data.year,
          summary: parsed.data.summary,
          challenge: parsed.data.challenge || parsed.data.summary,
          solution: parsed.data.solution || parsed.data.summary,
          deliverables: parsed.data.deliverables,
          imageUrl: parsed.data.imageUrl || null,
          isPublished: true,
        },
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `Menambahkan portofolio publik "${portfolio.title}"`,
          entityCode: "KONTEN",
        },
      });
      return NextResponse.json({ ok: true, portfolio }, { status: 201 });
    }

    const baseSlug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const article = await prisma.article.create({
      data: {
        slug,
        title: parsed.data.title,
        category: parsed.data.category,
        readMinutes: parsed.data.readMinutes,
        publishedAt: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        excerpt: parsed.data.excerpt,
        imageUrl: parsed.data.imageUrl || null,
        keyPoints: [],
        body: parsed.data.body,
        isPublished: true,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menerbitkan artikel jurnal "${article.title}"`,
        entityCode: "KONTEN",
      },
    });

    return NextResponse.json({ ok: true, article }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal memublikasikan konten." }, { status: 500 });
  }
}

const toggleContentSchema = z.object({
  kind: z.enum(["portfolio", "article"]),
  id: z.string().min(1),
  isPublished: z.boolean(),
});

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role === "client") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  try {
    const parsed = toggleContentSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
    }
    const { kind, id, isPublished } = parsed.data;
    if (kind === "portfolio") {
      const updated = await prisma.portfolioShowcase.update({
        where: { id },
        data: { isPublished },
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `${isPublished ? "Menayangkan" : "Menyembunyikan"} portofolio "${updated.title}"`,
          entityCode: "KONTEN",
        },
      });
      return NextResponse.json({ ok: true, portfolio: updated });
    }
    const updated = await prisma.article.update({
      where: { id },
      data: { isPublished },
    });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `${isPublished ? "Menayangkan" : "Menyembunyikan"} artikel "${updated.title}"`,
        entityCode: "KONTEN",
      },
    });
    return NextResponse.json({ ok: true, article: updated });
  } catch {
    return NextResponse.json({ error: "Konten tidak ditemukan." }, { status: 404 });
  }
}

export async function DELETE(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role === "client") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if ((kind !== "portfolio" && kind !== "article") || !id) {
    return NextResponse.json({ error: "Parameter penghapusan tidak valid." }, { status: 400 });
  }

  try {
    if (kind === "portfolio") {
      const deleted = await prisma.portfolioShowcase.delete({ where: { id } });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.fullName,
          role: session.role,
          action: `Menghapus portofolio "${deleted.title}"`,
          entityCode: "KONTEN",
        },
      });
      return NextResponse.json({ ok: true });
    }
    const deleted = await prisma.article.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.fullName,
        role: session.role,
        action: `Menghapus artikel "${deleted.title}"`,
        entityCode: "KONTEN",
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Konten tidak ditemukan." }, { status: 404 });
  }
}
