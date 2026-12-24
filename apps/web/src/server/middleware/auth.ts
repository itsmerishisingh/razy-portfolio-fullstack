import { getSupabaseAdmin } from "../supabase/server-client";
import { env } from "../config/env";
export interface AdminUser { id:string; email:string; }
/** Verify Supabase JWT (Authorization: Bearer <token>) and admin membership via ADMIN_EMAILS env or admin_roles table. */
export async function requireAdmin(req:Request):Promise<{user:AdminUser}|{error:string;status:number}>{
  const sb = getSupabaseAdmin();
  if (!sb) return { error:"Admin backend is not configured. Set Supabase environment variables.", status:401 };
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if (!token) return { error:"Unauthorized", status:401 };
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user?.email) return { error:"Unauthorized", status:401 };
  const email = data.user.email.toLowerCase();
  if (env.adminEmails.includes(email)) return { user:{ id:data.user.id, email } };
  const { data: role } = await sb.from("admin_roles").select("user_id").eq("user_id",data.user.id).maybeSingle();
  if (role) return { user:{ id:data.user.id, email } };
  return { error:"Forbidden: not an admin", status:403 };
}
