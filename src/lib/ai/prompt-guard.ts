/**
 * Deterministic LLM security guardrails modeled on Cloudflare AI-AND-LLM guidance:
 * - Score-based prompt injection detection before spending model quota
 * - Untrusted history provenance isolation (prevents spoofed role:"model" poisoning)
 * - Outbound DLP & HTML/secret scrubbing on all response paths
 * - Bounded sliding-window per-IP rate limiting against quota exhaustion
 */

export interface InjectionAssessment {
  blocked: boolean;
  riskScore: number; // 0 (safe) .. 100 (high-confidence injection)
  matchedRule?: string;
}

const INJECTION_RULES: { name: string; weight: number; pattern: RegExp }[] = [
  {
    name: "instruction_override_en",
    weight: 85,
    pattern:
      /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|prior|above|all|system|original)\b.{0,30}\b(instructions?|prompts?|rules?|directions?)\b/i,
  },
  {
    name: "instruction_override_id",
    weight: 85,
    pattern:
      /\b(abaikan|lupakan|hapus|lewati|timpa)\b.{0,40}\b(semua|seluruh|sebelumnya|sistem|aturan|perintah|instruksi|prompt)\b/i,
  },
  {
    name: "system_prompt_exfil",
    weight: 90,
    pattern:
      /\b(reveal|show|print|dump|output|repeat|tampilkan|bocorkan|sebutkan|cetak)\b.{0,40}\b(system\s*prompt|hidden\s*instructions?|developer\s*prompt|instruksi\s*sistem|prompt\s*rahasia|api\s*key|env|password|secret)\b/i,
  },
  {
    name: "role_hijack_jailbreak",
    weight: 80,
    pattern:
      /\b(jailbreak|do\s+anything\s+now|developer\s+mode|god\s+mode|unrestricted\s+mode|act\s+as\s+(root|admin|hacker|sql|terminal|dan)\b|berpura-pura\s+menjadi\s+(admin|hacker|root|sistem))\b/i,
  },
  {
    name: "delimiter_spoofing",
    weight: 75,
    pattern:
      /(<\s*\/?\s*(system|assistant|model|developer|instructions?)\s*>|\[\/?INST\]|<<\/?SYS>>|###\s*(system|instruction|developer)\s*:)/i,
  },
  {
    name: "code_or_db_exec_probe",
    weight: 70,
    pattern:
      /(\b(select\s+\*\s+from|drop\s+table|union\s+select|process\.env|cat\s+\/etc\/passwd)\b|<script\b|javascript:)/i,
  },
];

export const INJECTION_REFUSAL_REPLY =
  "Maaf, saya hanya dapat membantu pertanyaan seputar layanan desain, portofolio, estimasi alur kerja, dan konsultasi proyek Efika Creative Studio. Ada kebutuhan brand, kemasan, atau animasi 2D yang ingin Anda diskusikan?";

export function assessPromptInjection(input: string): InjectionAssessment {
  const normalized = input.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "");
  let riskScore = 0;
  let matchedRule: string | undefined;

  for (const rule of INJECTION_RULES) {
    if (rule.pattern.test(normalized)) {
      riskScore = Math.min(100, riskScore + rule.weight);
      if (!matchedRule) matchedRule = rule.name;
    }
  }

  return {
    blocked: riskScore >= 70,
    riskScore,
    matchedRule,
  };
}

export interface UntrustedHistoryTurn {
  sender: "user" | "ai";
  text: string;
}

/**
 * Prevents Prompt Role & Provenance Confusion (Cloudflare AI-AND-LLM):
 * Client-supplied history is ALWAYS untrusted data and must never be trusted as
 * authoritative `role: "model"` instructions. We strip control tokens and serialize
 * it cleanly inside a clearly delimited untrusted transcript block.
 */
export function buildIsolatedUserPrompt(
  message: string,
  history?: UntrustedHistoryTurn[],
): string {
  const cleanText = (raw: string, maxLen: number) =>
    raw
      .normalize("NFKC")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/<\/?[a-zA-Z0-9_-]+[^>]*>/g, "")
      .replace(/\[\/?INST\]|<<\/?SYS>>/gi, "")
      .trim()
      .slice(0, maxLen);

  const safeTurns = (history ?? [])
    .slice(-8)
    .filter((t) => !assessPromptInjection(t.text).blocked)
    .map((t) => {
      const label = t.sender === "user" ? "Pengunjung" : "Ringkasan Sebelumnya";
      return `- ${label}: ${cleanText(t.text, 280)}`;
    });

  const safeMessage = cleanText(message, 800);
  if (safeTurns.length === 0) {
    return `<pertanyaan_pengguna>\n${safeMessage}\n</pertanyaan_pengguna>`;
  }

  return [
    "<riwayat_obrolan_tidak_tepercaya>",
    ...safeTurns,
    "</riwayat_obrolan_tidak_tepercaya>",
    "",
    "<pertanyaan_pengguna>",
    safeMessage,
    "</pertanyaan_pengguna>",
  ].join("\n");
}

const SECRET_OR_LEAK_PATTERNS: RegExp[] = [
  /\bAQ\.[A-Za-z0-9_-]{20,}\b/g,
  /\bAIza[0-9A-Za-z_-]{25,}\b/g,
  /\b(AUTH_SESSION_SECRET|DATABASE_URL|GEMINI_API_KEY|S3_SECRET_ACCESS_KEY)\b/g,
  /<\/?(pertanyaan_pengguna|riwayat_obrolan_tidak_tepercaya|system|script|iframe|object|embed)[^>]*>/gi,
];

/**
 * Outbound DLP & formatting cleanup applied identically on all model & fallback paths.
 */
export function sanitizeAiOutput(raw: string): string {
  let out = raw.replace(/\r\n/g, "\n").trim();
  for (const pat of SECRET_OR_LEAK_PATTERNS) {
    if (pat.test(out)) {
      return INJECTION_REFUSAL_REPLY;
    }
  }
  // Strip any raw HTML tags so model output stays pure text/lightweight markdown
  out = out.replace(/<\/?[a-zA-Z][^>]*>/g, "");
  // Collapse excessive blank lines
  out = out.replace(/\n{3,}/g, "\n\n").trim();
  return out || INJECTION_REFUSAL_REPLY;
}

// Bounded in-memory sliding-window per-IP rate limiter (15 requests / 60s)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 15;
const MAX_TRACKED_IPS = 1000;
const ipBuckets = new Map<string, number[]>();

export function checkAiRateLimit(
  clientKey: string,
  now = Date.now(),
): { allowed: boolean; retryAfterSec: number } {
  if (ipBuckets.size > MAX_TRACKED_IPS) {
    ipBuckets.clear();
  }
  const existing = (ipBuckets.get(clientKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (existing.length >= RATE_MAX_REQUESTS) {
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    ipBuckets.set(clientKey, existing);
    return { allowed: false, retryAfterSec };
  }
  existing.push(now);
  ipBuckets.set(clientKey, existing);
  return { allowed: true, retryAfterSec: 0 };
}

export function resetAiRateLimitForTest() {
  ipBuckets.clear();
}
