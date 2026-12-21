import type { PrismaClient } from "@prisma/client";
import type {
  ArticleItem,
  AuditLogItem,
  IncentiveRecord,
  LeadRecord,
  MeetingRecord,
  PaymentRecord,
  PortfolioItem,
  ProjectFileVersion,
  ProjectRecord,
  QuotationRecord,
  RevisionItem,
  ServiceItem,
  UserProfile,
} from "@/lib/domain/types";
import type { SessionPayload } from "@/lib/auth/session";
import {
  mapArticleRow,
  mapPortfolioRow,
  mapServiceRow,
  mapUserRow,
  type StudioSettingDto,
} from "./catalog-mappers";
import {
  mapAuditLogRow,
  mapIncentiveRow,
  mapLeadRow,
  mapMeetingRow,
  mapPaymentRow,
  mapProjectFileRow,
  mapProjectRow,
  mapQuotationRow,
  mapRevisionRow,
  mapStudioSettingRow,
} from "./workspace-record-mappers";

export { mapArticleRow, mapPortfolioRow, mapServiceRow, type StudioSettingDto };

export interface WorkspacePayload {
  me: UserProfile | null;
  profiles: UserProfile[];
  leads: LeadRecord[];
  quotations: QuotationRecord[];
  projects: ProjectRecord[];
  payments: PaymentRecord[];
  projectFiles: ProjectFileVersion[];
  revisions: RevisionItem[];
  meetings: MeetingRecord[];
  incentives: IncentiveRecord[];
  portfolios: PortfolioItem[];
  services: ServiceItem[];
  articles: ArticleItem[];
  settings: StudioSettingDto | null;
  auditLogs: AuditLogItem[];
}

export async function loadRoleScopedWorkspace(
  prisma: PrismaClient,
  session: SessionPayload,
): Promise<WorkspacePayload> {
  const isClient = session.role === "client";
  const isAdmin = session.role === "admin";
  const isCreativeDirector = session.role === "creative_director";
  const isDesigner = session.role === "designer";

  const [
    meRow,
    users,
    studioStaffNames,
    leads,
    quotations,
    projects,
    payments,
    projectFiles,
    revisions,
    meetings,
    incentives,
    portfolios,
    services,
    articles,
    setting,
    auditLogs,
  ] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.userId } }),
    isAdmin
      ? prisma.user.findMany({ orderBy: { createdAt: "desc" } })
      : isCreativeDirector
        ? prisma.user.findMany({
            where: { role: { in: ["designer", "creative_director"] } },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    isClient
      ? Promise.resolve([])
      : prisma.user.findMany({
          where: { role: { in: ["designer", "creative_director"] } },
          select: { id: true, fullName: true },
        }),
    isAdmin ? prisma.lead.findMany({ orderBy: { createdAt: "desc" } }) : Promise.resolve([]),
    isAdmin
      ? prisma.quotation.findMany({ orderBy: { createdAt: "desc" } })
      : isClient
        ? prisma.quotation.findMany({
            where: { clientEmail: session.email },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    prisma.project.findMany({
      where: isClient ? { clientId: session.userId } : undefined,
      include: {
        client: true,
        picDesigner: true,
        quotation: true,
        milestones: { orderBy: { stepOrder: "asc" } },
      },
      orderBy: { deadlineAt: "asc" },
    }),
    isAdmin
      ? prisma.payment.findMany({
          include: { quotation: true, project: true },
          orderBy: { createdAt: "desc" },
        })
      : isClient
        ? prisma.payment.findMany({
            where: { quotation: { clientEmail: session.email } },
            include: { quotation: true, project: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    prisma.projectFile.findMany({
      where: isClient ? { project: { clientId: session.userId } } : undefined,
      include: { uploadedBy: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.revision.findMany({
      where: isClient ? { clientId: session.userId } : undefined,
      include: { project: true, client: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.meeting.findMany({
      where: isClient ? { project: { clientId: session.userId } } : undefined,
      include: { project: { include: { client: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    isAdmin || isCreativeDirector
      ? prisma.designerIncentive.findMany({
          include: { project: true, designer: true },
          orderBy: { createdAt: "desc" },
        })
      : isDesigner
        ? prisma.designerIncentive.findMany({
            where: { designerId: session.userId },
            include: { project: true, designer: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    isClient
      ? Promise.resolve([])
      : prisma.portfolioShowcase.findMany({ orderBy: { createdAt: "desc" } }),
    isAdmin
      ? prisma.servicePackage.findMany({ orderBy: { createdAt: "asc" } })
      : Promise.resolve([]),
    isAdmin
      ? prisma.article.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    isAdmin || isClient
      ? prisma.studioSetting.findUnique({ where: { id: "default" } })
      : Promise.resolve(null),
    isAdmin
      ? prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 })
      : Promise.resolve([]),
  ]);

  const userNameById = new Map(studioStaffNames.map((u) => [u.id, u.fullName]));
  const scopedProfiles = isAdmin
    ? users.map(mapUserRow)
    : isCreativeDirector
      ? users.map((u) => ({
          ...mapUserRow(u),
          email: u.id === session.userId ? u.email : "",
          phoneWa: u.id === session.userId ? u.phoneWa : "",
        }))
      : meRow
        ? [mapUserRow(meRow)]
        : [];

  return {
    me: meRow ? mapUserRow(meRow) : null,
    profiles: scopedProfiles,
    leads: leads.map(mapLeadRow),
    quotations: quotations.map(mapQuotationRow),
    projects: projects.map((p) => mapProjectRow(p, userNameById)),
    payments: payments.map(mapPaymentRow),
    projectFiles: projectFiles.map(mapProjectFileRow),
    revisions: revisions.map(mapRevisionRow),
    meetings: meetings.map(mapMeetingRow),
    incentives: incentives.map(mapIncentiveRow),
    portfolios: portfolios.map(mapPortfolioRow),
    services: services.map(mapServiceRow),
    articles: articles.map(mapArticleRow),
    settings: mapStudioSettingRow(setting),
    auditLogs: auditLogs.map(mapAuditLogRow),
  };
}
