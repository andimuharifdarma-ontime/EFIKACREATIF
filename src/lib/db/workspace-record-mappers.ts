import type { Prisma } from "@prisma/client";
import type {
  AuditLogItem,
  IncentiveRecord,
  LeadRecord,
  MeetingRecord,
  PaymentRecord,
  ProjectFileVersion,
  ProjectRecord,
  QuotationRecord,
  RevisionItem,
} from "@/lib/domain/types";
import type { StudioSettingDto } from "./catalog-mappers";

type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: { client: true; picDesigner: true; quotation: true; milestones: true };
}>;
type PaymentWithRelations = Prisma.PaymentGetPayload<{
  include: { quotation: true; project: true };
}>;
type FileWithUploader = Prisma.ProjectFileGetPayload<{ include: { uploadedBy: true } }>;
type RevisionWithRelations = Prisma.RevisionGetPayload<{
  include: { project: true; client: true };
}>;
type MeetingWithRelations = Prisma.MeetingGetPayload<{
  include: { project: { include: { client: true } } };
}>;
type IncentiveWithRelations = Prisma.DesignerIncentiveGetPayload<{
  include: { project: true; designer: true };
}>;

export function mapLeadRow(l: Prisma.LeadGetPayload<object>): LeadRecord {
  return {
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
  };
}

export function mapQuotationRow(q: Prisma.QuotationGetPayload<object>): QuotationRecord {
  return {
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
  };
}

export function mapProjectRow(
  p: ProjectWithRelations,
  userNameById: Map<string, string>,
): ProjectRecord {
  return {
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
  };
}

export function mapPaymentRow(p: PaymentWithRelations): PaymentRecord {
  return {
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
  };
}

export function mapProjectFileRow(f: FileWithUploader): ProjectFileVersion {
  return {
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
  };
}

export function mapRevisionRow(r: RevisionWithRelations): RevisionItem {
  return {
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
  };
}

export function mapMeetingRow(m: MeetingWithRelations): MeetingRecord {
  return {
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
  };
}

export function mapIncentiveRow(i: IncentiveWithRelations): IncentiveRecord {
  return {
    id: i.id,
    projectCode: i.project.code,
    projectTitle: i.project.title,
    designerName: i.designer.fullName,
    projectValue: i.projectValue,
    percentage: i.percentage,
    bonusAmount: i.bonusAmount,
    status: i.status,
    paidAt: i.paidAt?.toISOString(),
  };
}

export function mapStudioSettingRow(
  setting: Prisma.StudioSettingGetPayload<object> | null,
): StudioSettingDto | null {
  if (!setting) return null;
  return {
    studioName: setting.studioName,
    waPhone: setting.waPhone,
    bankName: setting.bankName,
    bankAccount: setting.bankAccount,
    bankHolder: setting.bankHolder,
    qrisUrl: setting.qrisUrl ?? undefined,
    sopTemplate: setting.sopTemplate,
    ndaTemplate: setting.ndaTemplate,
  };
}

export function mapAuditLogRow(a: Prisma.AuditLogGetPayload<object>): AuditLogItem {
  return {
    id: a.id,
    actorName: a.actorName,
    role: a.role,
    action: a.action,
    entityCode: a.entityCode,
    createdAt: a.createdAt.toISOString(),
  };
}
