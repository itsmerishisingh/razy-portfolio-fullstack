import { projects } from "@/lib/data/projects";
import { getSupabaseAdmin } from "../supabase/server-client";
export async function getStats(){
  const sb=getSupabaseAdmin();
  if(!sb) return { projectCount:projects.length, messageCount:0, source:"bundled" as const };
  const p=await sb.from("projects").select("id",{count:"exact",head:true});
  const m=await sb.from("contact_messages").select("id",{count:"exact",head:true});
  return { projectCount:p.count??projects.length, messageCount:m.count??0, source:"supabase" as const };
}
