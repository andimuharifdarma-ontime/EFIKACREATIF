const GOOGLE_MEET_PATTERN = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}(?:[/?#].*)?$/i;
const ZOOM_PATTERN = /^https:\/\/([a-z0-9-]+\.)?zoom\.us\/(j|my)\/[A-Za-z0-9._-]+(?:[/?#].*)?$/i;
const JITSI_PATTERN = /^https:\/\/meet\.jit\.si\/[A-Za-z0-9_-]{6,80}(?:[/?#].*)?$/i;
const TEAMS_PATTERN = /^https:\/\/teams\.(microsoft|live)\.com\/.+/i;

/**
 * Validates that a meeting link is a genuine, joinable HTTPS video room URL
 * (Google Meet xxx-yyyy-zzz, Zoom, Jitsi Meet, or Microsoft Teams) — rejecting
 * placeholder slugs like `efk-menunggu-konfirmasi` that trigger Google Meet errors.
 */
export function isValidMeetingUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return (
    GOOGLE_MEET_PATTERN.test(trimmed) ||
    ZOOM_PATTERN.test(trimmed) ||
    JITSI_PATTERN.test(trimmed) ||
    TEAMS_PATTERN.test(trimmed)
  );
}

export function getMeetingProviderLabel(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes("meet.google.com")) return "Google Meet";
  if (lower.includes("zoom.us")) return "Zoom Meeting";
  if (lower.includes("teams.")) return "Microsoft Teams";
  if (lower.includes("meet.jit.si")) return "Ruang Video Efika";
  return "Ruang Meeting";
}

/**
 * Generates an immediately joinable, zero-login HTTPS video room URL on Jitsi Meet
 * when Admin needs a working link in 1 click without creating a Google Meet manually.
 */
export function buildInstantVideoRoomUrl(projectCode: string, meetingId: string): string {
  const cleanCode = projectCode.replace(/[^A-Za-z0-9]/g, "");
  const cleanSuffix = meetingId.replace(/[^A-Za-z0-9]/g, "").slice(-6) || "Room01";
  return `https://meet.jit.si/EfikaCreative-${cleanCode}-${cleanSuffix}`;
}

/**
 * Builds a pre-filled Google Calendar event link (1-hour default duration).
 */
export function buildGoogleCalendarUrl(input: {
  title: string;
  scheduledAt: string;
  meetUrl?: string;
  details?: string;
}): string {
  const start = new Date(input.scheduledAt);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Efika Creative · ${input.title}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: [input.details, input.meetUrl ? `Tautan Meeting: ${input.meetUrl}` : ""]
      .filter(Boolean)
      .join("\n"),
    location: input.meetUrl || "Online Video Meeting",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
