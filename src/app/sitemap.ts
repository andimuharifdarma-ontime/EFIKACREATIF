import type { MetadataRoute } from "next";
import { appEnv } from "@/lib/env";
import { getPrisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = appEnv.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/layanan`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/portofolio`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/artikel`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/konsultasi`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/ai`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
  ];

  const prisma = getPrisma();
  if (!prisma) return staticRoutes;

  try {
    const [portfolios, articles] = await Promise.all([
      prisma.portfolioShowcase.findMany({
        where: { isPublished: true },
        select: { slug: true, createdAt: true },
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const portfolioEntries: MetadataRoute.Sitemap = portfolios.map((p) => ({
      url: `${baseUrl}/portofolio/${p.slug}`,
      lastModified: p.createdAt,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

    const articleEntries: MetadataRoute.Sitemap = articles.map((a) => ({
      url: `${baseUrl}/artikel/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [...staticRoutes, ...portfolioEntries, ...articleEntries];
  } catch {
    return staticRoutes;
  }
}
