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

  const [
    meRow,
    users,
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
    isClient ? Promise.resolve([]) : prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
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
    prisma.payment.findMany({
      where: isClient ? { quotation: { clientEmail: session.email } } : undefined,
      include: { quotation: true, project: true },
      orderBy: { createdAt: "desc" },
    }),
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
    isClient
      ? Promise.resolve([])
      : prisma.designerIncentive.findMany({
          include: { project: true, designer: true },
          orderBy: { createdAt: "desc" },
        }),
    prisma.portfolioShowcase.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.servicePackage.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.article.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.studioSetting.findUnique({ where: { id: "default" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  const userNameById = new Map(users.map((u) => [u.id, u.fullName]));

  return {
    me: meRow ? mapUserRow(meRow) : null,
    profiles: isClient && meRow ? [mapUserRow(meRow)] : users.map(mapUserRow),
    leads: leads.map((l) => ({
      id: l.id,
      code: l.code,
      picName: l.picName,
      brandName: l.brandName,
      email: l.email,
      phoneWa: l.phoneWa,
      serviceCategory: l.serviceCategory,
      targetDuration: l.targetDuration,
      targetDeadline: l.targetDeadline?.toISOString(),
      budgetRange: l.budgetRange,
      briefSummary: l.briefSummary,
      attachmentUrl: l.attachmentUrl ?? undefined,
      attachmentName: l.attachmentName ?? undefined,
      source: l.source,
      status: l.status,
      createdAt: l.createdAt.toISOString(),
    })),
    quotations: quotations.map((q) => ({
      id: q.id,
      code: q.code,
      dealToken: q.dealToken,
      leadId: q.leadId ?? undefined,
      clientName: q.clientName,
      brandName: q.brandName,
      clientEmail: q.clientEmail,
      clientWa: q.clientWa,
      serviceTitle: q.serviceTitle,
      scopeBrief: q.scopeBrief,
      deliverables: q.deliverables,
      totalAmount: q.totalAmount,
      dpAmount: q.dpAmount,
      targetDeadline: q.targetDeadline?.toISOString(),
      sopAcceptedAt: q.sopAcceptedAt?.toISOString(),
      ndaEnabled: q.ndaEnabled,
      status: q.status,
      expiresAt: q.expiresAt.toISOString(),
    })),
    projects: projects.map((p) => ({
      id: p.id,
      code: p.code,
      quotationCode: p.quotation?.code ?? "-",
      clientId: p.clientId,
      clientName: p.client.fullName,
      brandName: p.brandName,
      title: p.title,
      serviceCategory: p.serviceCategory,
      briefFinal: p.briefFinal,
      totalValue: p.totalValue,
      progressPct: p.progressPct,
      status: p.status,
      paymentStatus: p.paymentStatus,
      ndaEnabled: p.ndaEnabled,
      deadlineAt: p.deadlineAt.toISOString(),
      picDesignerId: p.picDesignerId ?? undefined,
      picDesignerName: p.picDesigner?.fullName,
      supportDesignerIds: p.supportDesignerIds ?? [],
      supportDesigners: (p.supportDesignerIds ?? [])
        .map((id) => userNameById.get(id))
        .filter((name): name is string => Boolean(name)),
      milestones: p.milestones.map((m) => ({
        stepOrder: m.stepOrder,
        title: m.title,
        isCompleted: m.isCompleted,
        completedAt: m.completedAt?.toISOString(),
      })),
      masterZipUrl: p.masterZipKey ? `/api/projects/${p.id}/download-master` : undefined,
      figmaMasterUrl: p.figmaMasterUrl ?? undefined,
      driveFinalUrl: p.driveFinalUrl ?? undefined,
    })),
    payments: payments.map((p) => ({
      id: p.id,
      code: p.code,
      projectCode: p.project?.code,
      quotationCode: p.quotation.code,
      clientName: p.quotation.clientName,
      brandName: p.quotation.brandName,
      clientEmail: p.quotation.clientEmail,
      termType: p.termType,
      method: p.method,
      source: p.source,
      amount: p.amount,
      status: p.status,
      receiptNumber: p.receiptNumber ?? undefined,
      proofFileName: p.proofKey ? p.proofKey.split("/").pop() : undefined,
      proofUrl: p.proofKey?.startsWith("/api/files/") ? p.proofKey : undefined,
      createdAt: p.createdAt.toISOString(),
    })),
    projectFiles: projectFiles.map((f) => ({
      id: f.id,
      projectId: f.projectId,
      versionLabel: f.versionLabel,
      title: f.title,
      previewFigmaUrl: f.previewFigmaUrl,
      previewDriveUrl: f.previewDriveUrl,
      fileUrl: f.fileUrl ?? undefined,
      fileName: f.fileName ?? undefined,
      isMaster: f.isMaster,
      uploadedBy: f.uploadedBy.fullName,
      uploadedAt: f.createdAt.toISOString(),
    })),
    revisions: revisions.map((r) => ({
      id: r.id,
      projectId: r.projectId,
      projectCode: r.project.code,
      projectTitle: r.project.title,
      versionLabel: r.versionLabel,
      clientName: r.client.fullName,
      notes: r.notes,
      attachmentUrl: r.attachmentUrl ?? undefined,
      attachmentName: r.attachmentName ?? undefined,
      status: r.status,
      designerReply: r.designerReply ?? undefined,
      createdAt: r.createdAt.toISOString(),
    })),
    meetings: meetings.map((m) => ({
      id: m.id,
      projectCode: m.project.code,
      projectTitle: m.project.title,
      clientName: m.project.client.fullName,
      title: m.title,
      category: m.category,
      scheduledAt: m.scheduledAt.toISOString(),
      meetUrl: m.meetUrl,
      status: m.status,
      reminderH1Sent: m.reminderH1Sent,
    })),
    incentives: incentives.map((i) => ({
      id: i.id,
      projectCode: i.project.code,
      projectTitle: i.project.title,
      designerName: i.designer.fullName,
      projectValue: i.projectValue,
      percentage: i.percentage,
      bonusAmount: i.bonusAmount,
      status: i.status,
      paidAt: i.paidAt?.toISOString(),
    })),
    portfolios: portfolios.map(mapPortfolioRow),
    services: services.map(mapServiceRow),
    articles: articles.map(mapArticleRow),
    settings: setting
      ? {
          studioName: setting.studioName,
          waPhone: setting.waPhone,
          bankName: setting.bankName,
          bankAccount: setting.bankAccount,
          bankHolder: setting.bankHolder,
          qrisUrl: setting.qrisUrl ?? undefined,
          sopTemplate: setting.sopTemplate,
          ndaTemplate: setting.ndaTemplate,
        }
      : null,
    auditLogs: auditLogs.map((a) => ({
      id: a.id,
      actorName: a.actorName,
      role: a.role,
      action: a.action,
      entityCode: a.entityCode,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}
