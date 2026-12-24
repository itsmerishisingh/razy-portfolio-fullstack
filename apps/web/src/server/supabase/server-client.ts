import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, supabaseConfigured } from "../config/env";
let client: SupabaseClient | null = null;
/** Server-only service-role client. Returns null when Supabase is not configured. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) client = createClient(env.supabaseUrl, env.serviceRoleKey, { auth:{ persistSession:false } });
  return client;
}
