export const appEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  adminWaPhone: process.env.NEXT_PUBLIC_ADMIN_WA_PHONE ?? "6281382670872",
  adminWaDisplay: process.env.NEXT_PUBLIC_ADMIN_WA_DISPLAY ?? "+62 813-8267-0872",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
};

export function isSupabaseConfigured(): boolean {
  return Boolean(appEnv.supabaseUrl && appEnv.supabaseAnonKey);
}

export function isGeminiConfigured(): boolean {
  return Boolean(appEnv.geminiApiKey);
}
