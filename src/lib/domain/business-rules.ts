import type {
  PaymentTerm,
  ProjectRecord,
  UserProfile,
  UserRole,
} from "./types";

/**
 * Sequence Diagram #4 & SOP Guard:
 * Master File (.ZIP / Figma / Drive Final) hanya boleh dibuka jika
 * pengerjaan sudah 100% selesai DAN pembayaran pelunasan telah diverifikasi sah.
 */
export function canDownloadMasterFile(
  project: Pick<ProjectRecord, "progressPct" | "paymentStatus">,
): { allowed: boolean; reason?: string } {
  if (project.progressPct < 100) {
    return {
      allowed: false,
      reason: `Progres pengerjaan masih ${project.progressPct}%. Master file baru terbuka setelah desain selesai 100%.`,
    };
  }
  if (project.paymentStatus !== "paid_full") {
    return {
      allowed: false,
      reason:
        "Pembayaran pelunasan 100% belum diverifikasi Admin. Saat ini Anda hanya dapat menggunakan Mode Tinjau Preview (View-Only).",
    };
  }
  return { allowed: true };
}

/**
 * NFR-06 Guard NDA:
 * Proyek yang mengaktifkan opsi NDA dilarang keras dipublikasikan ke Portofolio Publik.
 */
export function canPublishPortfolio(
  project: Pick<ProjectRecord, "ndaEnabled" | "status">,
): { allowed: boolean; reason?: string } {
  if (project.ndaEnabled) {
    return {
      allowed: false,
      reason:
        "Guard NDA Aktif: Klien mengaktifkan perjanjian kerahasiaan (NDA), sehingga proyek ini terkunci dari publikasi portofolio publik.",
    };
  }
  if (project.status !== "selesai") {
    return {
      allowed: false,
      reason: "Publikasi portofolio hanya disarankan setelah proyek selesai 100%.",
    };
  }
  return { allowed: true };
}

/**
 * Auto-Account Creation Guard (ACC v7.0):
 * Akun Portal Klien otomatis dibuat HANYA saat verifikasi DP 50% sah
 * untuk klien baru (tidak membuat akun baru/reset ulang saat pelunasan atau repeat order).
 */
export function shouldAutoCreateClientAccount(
  termType: PaymentTerm,
  clientAlreadyHasAccount: boolean,
): boolean {
  return termType === "dp" && !clientAlreadyHasAccount;
}

/**
 * First-Login Security Gate (D-05):
 * Pengguna dengan password sementara wajib membuat password pribadi baru sebelum masuk portal.
 */
export function requiresForcePasswordChange(
  profile: Pick<UserProfile, "mustChangePassword">,
): boolean {
  return profile.mustChangePassword === true;
}

/**
 * FR-10 Incentive Engine:
 * Menghitung nominal bonus rupiah desainer berdasarkan persentase dari nilai proyek.
 */
export function calculateDesignerIncentive(
  projectValue: number,
  percentage: number,
): number {
  if (projectValue < 0 || percentage < 0 || percentage > 100) {
    throw new RangeError("Nilai proyek dan persentase insentif harus valid (0..100).");
  }
  return Math.round((projectValue * percentage) / 100);
}

/**
 * RBAC Plotting Guard:
 * Hanya Creative Director (Bang Ihsan) yang berwenang melakukan Plotting PIC Desainer.
 */
export function canPlotDesignerPic(role: UserRole): boolean {
  return role === "creative_director";
}

/**
 * Studio Urgency Ordering (T-01):
 * Mengurutkan proyek aktif berdasarkan deadline terdekat terlebih dahulu; proyek selesai ditaruh di bawah.
 */
export function sortStudioProjectsByUrgency<
  T extends Pick<ProjectRecord, "deadlineAt" | "status">,
>(projects: T[]): T[] {
  return [...projects].sort((a, b) => {
    const aDone = a.status === "selesai" ? 1 : 0;
    const bDone = b.status === "selesai" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return new Date(a.deadlineAt).getTime() - new Date(b.deadlineAt).getTime();
  });
}

export function generateTempPassword(prefix = "EFK"): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}-TMP`;
}
