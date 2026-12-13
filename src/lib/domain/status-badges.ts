import type { StatusTone } from "@/components/ui/StatusBadge";
import type {
  MeetingStatus,
  PaymentStage,
  ProjectStatus,
  RevisionStatus,
} from "./types";

type ClientStatusKey = ProjectStatus | PaymentStage | RevisionStatus | MeetingStatus;

const STATUS_META: Record<ClientStatusKey, { label: string; tone: StatusTone }> = {
  menunggu_dp: { label: "Menunggu DP", tone: "warning" },
  berjalan: { label: "Sedang Dikerjakan", tone: "blue" },
  menunggu_review: { label: "Menunggu Review", tone: "orange" },
  revisi: { label: "Tahap Revisi", tone: "coral" },
  selesai: { label: "Selesai", tone: "success" },
  unpaid: { label: "Belum Dibayar", tone: "neutral" },
  dp_verified: { label: "DP 50% Lunas", tone: "warning" },
  full_submitted: { label: "Pelunasan Dicek", tone: "orange" },
  paid_full: { label: "Lunas 100%", tone: "success" },
  menunggu: { label: "Menunggu", tone: "warning" },
  dikerjakan: { label: "Dikerjakan Desainer", tone: "orange" },
  dikonfirmasi: { label: "Terkonfirmasi", tone: "success" },
  dibatalkan: { label: "Dibatalkan", tone: "danger" },
};

export function getStatusBadgeProps(status: ClientStatusKey): {
  label: string;
  tone: StatusTone;
} {
  return STATUS_META[status] ?? { label: status, tone: "neutral" };
}
