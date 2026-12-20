import type {
  ArticleItem,
  PortfolioItem,
  ServiceItem,
  UserProfile,
} from "@/lib/domain/types";

export interface StudioSettingDto {
  studioName: string;
  waPhone: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  qrisUrl?: string;
  sopTemplate: string;
  ndaTemplate: string;
}

export function mapUserRow(u: {
  id: string;
  fullName: string;
  email: string;
  phoneWa: string;
  companyName: string | null;
  role: UserProfile["role"];
  mustChangePassword: boolean;
  isActive: boolean;
}): UserProfile {
  const accountStatusLabel: UserProfile["accountStatusLabel"] = !u.isActive
    ? "Nonaktif"
    : u.mustChangePassword
      ? "Aktif · Wajib Ganti PW Awal"
      : "Aktif · Password Pribadi";

  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phoneWa: u.phoneWa,
    companyName: u.companyName ?? undefined,
    role: u.role,
    mustChangePassword: u.mustChangePassword,
    isActive: u.isActive,
    accountStatusLabel,
  };
}

export function mapServiceRow(s: {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  durationDays: string;
  basePrice: number;
  deliverables: string[];
  imageUrl: string | null;
  isActive?: boolean;
}): ServiceItem {
  const daysMatch = s.durationDays.match(/\d+/);
  return {
    id: s.id,
    slug: s.slug,
    code: s.slug.toUpperCase().slice(0, 6),
    category: (s.category as ServiceItem["category"]) || "Branding",
    name: s.name,
    tagline: s.tagline,
    description: s.description,
    deliverables: s.deliverables,
    basePrice: s.basePrice,
    estimatedDays: daysMatch ? Number(daysMatch[0]) : 14,
    durationLabel: s.durationDays,
    imageUrl: s.imageUrl || "/images/figma/svc-brand-identity.png",
    accentHex: "#FF4632",
    isActive: s.isActive ?? true,
  };
}

export function mapPortfolioRow(p: {
  id: string;
  slug: string;
  sourceProjectId: string | null;
  title: string;
  clientBrand: string;
  industry: string;
  serviceCategory: string;
  styleTag: string;
  colorTone: string;
  year: number;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  imageUrl: string | null;
  accentHex: string;
  isPublished: boolean;
}): PortfolioItem {
  return {
    id: p.id,
    slug: p.slug,
    sourceProjectId: p.sourceProjectId ?? undefined,
    title: p.title,
    clientBrand: p.clientBrand,
    industry: (p.industry as PortfolioItem["industry"]) || "F&B",
    serviceCategory: p.serviceCategory,
    tagLabel: p.styleTag,
    paletteLabel: p.colorTone,
    year: p.year,
    summary: p.summary,
    challenge: p.challenge,
    solution: p.solution,
    deliverables: p.deliverables,
    imageUrl: p.imageUrl || "/images/figma/hero-showreel-kopi-senja.png",
    accentHex: p.accentHex,
    isPublished: p.isPublished,
  };
}

export function mapArticleRow(a: {
  id: string;
  slug: string;
  title: string;
  category: string;
  readMinutes: number;
  publishedAt: string;
  excerpt: string;
  imageUrl: string | null;
  body: string[];
}): ArticleItem {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    category: a.category,
    excerpt: a.excerpt,
    content: a.body,
    readMinutes: a.readMinutes,
    publishedAt: a.publishedAt,
    authorName: "Tim Efika Creative",
    imageUrl: a.imageUrl || "/images/figma/art-featured-rebranding.png",
  };
}
