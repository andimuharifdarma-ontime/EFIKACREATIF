import { createBrowserClient } from "@supabase/ssr";
import { appEnv, isSupabaseConfigured } from "@/lib/env";

export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(appEnv.supabaseUrl, appEnv.supabaseAnonKey);
}
