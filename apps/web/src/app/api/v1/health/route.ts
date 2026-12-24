import { ok } from "@/server/http/responses";
import { supabaseConfigured } from "@/server/config/env";
export async function GET(){ return ok({ status:"ok", version:"1.0.0", supabaseConfigured: supabaseConfigured(), timestamp:new Date().toISOString() }); }
