import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db/prisma";
import { mapArticleRow, mapPortfolioRow, mapServiceRow } from "@/lib/db/workspace-mapper";

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ services: [], portfolios: [], articles: [] });
  }

  const [services, portfolios, articles] = await Promise.all([
    prisma.servicePackage.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.portfolioShowcase.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    services: services.map(mapServiceRow),
    portfolios: portfolios.map(mapPortfolioRow),
    articles: articles.map(mapArticleRow),
  });
}
