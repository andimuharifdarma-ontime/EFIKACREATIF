export type UserRole = "client" | "admin" | "designer" | "creative_director";

export type LeadStatus = "baru" | "follow_up" | "deal" | "batal";
export type LeadSource = "web_form" | "whatsapp" | "ai_escalation";

export type QuotationStatus =
  | "draft"
  | "sent"
  | "sop_accepted"
  | "dp_submitted"
  | "verified"
  | "expired";

export type ProjectStatus =
  | "menunggu_dp"
  | "berjalan"
  | "menunggu_review"
  | "revisi"
  | "selesai";

export type PaymentStage = "unpaid" | "dp_verified" | "full_submitted" | "paid_full";
export type PaymentTerm = "dp" | "cicilan" | "pelunasan";
export type PaymentMethod = "transfer" | "qris" | "tunai_onsite";
export type PaymentSource = "deal_link_01b" | "client_portal" | "admin_onsite";
export type VerificationStatus = "pending" | "verified" | "rejected";
export type RevisionStatus = "menunggu" | "dikerjakan" | "selesai";
export type MeetingCategory = "konsultasi" | "review_desain" | "final_handover";
export type MeetingStatus = "menunggu" | "dikonfirmasi" | "selesai" | "dibatalkan";
export type IncentiveStatus = "menunggu_lunas" | "siap_cair" | "dicairkan";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneWa: string;
  companyName?: string;
  role: UserRole;
  mustChangePassword: boolean;
  isActive: boolean;
  accountStatusLabel:
    | "Aktif · Password Pribadi"
    | "Aktif · Wajib Ganti PW Awal"
    | "Menunggu DP · Belum Ada Akun"
    | "Nonaktif";
}

export interface ServiceItem {
  id: string;
  slug: string;
  code: string;
  category: "Branding" | "Kemasan" | "Graphic Design" | "2D Animation" | "Digital Design";
  name: string;
  tagline: string;
  description: string;
  deliverables: string[];
  basePrice: number;
  estimatedDays: number;
  durationLabel: string;
  imageUrl: string;
  accentHex: string;
  isActive?: boolean;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  sourceProjectId?: string;
  title: string;
  clientBrand: string;
  industry: "F&B" | "Fashion & Beauty" | "Pendidikan & Kesehatan" | "Teknologi";
  serviceCategory: string;
  tagLabel: string;
  paletteLabel: string;
  year: number;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  imageUrl: string;
  secondaryImageUrl?: string;
  accentHex: string;
  isPublished: boolean;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string[];
  readMinutes: number;
  publishedAt: string;
  authorName: string;
  imageUrl: string;
}

export interface LeadRecord {
  id: string;
  code: string;
  picName: string;
  brandName: string;
  email: string;
  phoneWa: string;
  serviceCategory: string;
  targetDuration: string;
  targetDeadline?: string;
  budgetRange: string;
  briefSummary: string;
  attachmentUrl?: string;
  attachmentName?: string;
  source: LeadSource;
  status: LeadStatus;
  createdAt: string;
}

export interface QuotationRecord {
  id: string;
  code: string;
  dealToken: string;
  leadId?: string;
  clientName: string;
  brandName: string;
  clientEmail: string;
  clientWa: string;
  serviceTitle: string;
  scopeBrief: string;
  deliverables: string[];
  totalAmount: number;
  dpAmount: number;
  targetDeadline?: string;
  sopAcceptedAt?: string;
  ndaEnabled: boolean;
  status: QuotationStatus;
  expiresAt: string;
}

export interface ProjectMilestone {
  stepOrder: number;
  title: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface ProjectFileVersion {
  id: string;
  projectId: string;
  versionLabel: string;
  title: string;
  previewFigmaUrl: string;
  previewDriveUrl: string;
  fileUrl?: string;
  fileName?: string;
  isMaster: boolean;
  uploadedBy: string;
  uploadedAt: string;
}

export interface RevisionItem {
  id: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  versionLabel: string;
  clientName: string;
  notes: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: RevisionStatus;
  designerReply?: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  code: string;
  quotationCode: string;
  clientId: string;
  clientName: string;
  brandName: string;
  title: string;
  serviceCategory: string;
  briefFinal: string;
  totalValue: number;
  progressPct: number;
  status: ProjectStatus;
  paymentStatus: PaymentStage;
  ndaEnabled: boolean;
  deadlineAt: string;
  picDesignerId?: string;
  picDesignerName?: string;
  supportDesignerIds: string[];
  supportDesigners: string[];
  milestones: ProjectMilestone[];
  masterZipUrl?: string;
  figmaMasterUrl?: string;
  driveFinalUrl?: string;
}

export interface PaymentRecord {
  id: string;
  code: string;
  projectCode?: string;
  quotationCode: string;
  clientName: string;
  brandName: string;
  clientEmail: string;
  termType: PaymentTerm;
  method: PaymentMethod;
  source: PaymentSource;
  amount: number;
  status: VerificationStatus;
  receiptNumber?: string;
  proofFileName?: string;
  proofUrl?: string;
  createdAt: string;
}

export interface MeetingRecord {
  id: string;
  projectCode: string;
  projectTitle: string;
  clientName: string;
  title: string;
  category: MeetingCategory;
  scheduledAt: string;
  meetUrl: string;
  status: MeetingStatus;
  reminderH1Sent: boolean;
}

export interface IncentiveRecord {
  id: string;
  projectCode: string;
  projectTitle: string;
  designerName: string;
  projectValue: number;
  percentage: number;
  bonusAmount: number;
  status: IncentiveStatus;
  paidAt?: string;
}

export interface AuditLogItem {
  id: string;
  actorName: string;
  role: UserRole;
  action: string;
  entityCode: string;
  createdAt: string;
}
