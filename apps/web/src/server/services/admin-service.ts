import { getStats } from "../repositories/stats";
import { listMessages, updateMessageStatus } from "../repositories/messages";
import { getSupabaseAdmin } from "../supabase/server-client";
import { projectCreateSchema } from "../validation/schemas";
export const adminService = {
  stats: getStats, messages: listMessages,
  setMessageStatus: updateMessageStatus,
  async createProject(body:unknown){
    const parsed=projectCreateSchema.safeParse(body);
    if(!parsed.success) return { status:400, error:parsed.error.issues.map(i=>i.message).join("; ") };
    const sb=getSupabaseAdmin(); if(!sb) return { status:503, error:"Supabase is not configured." };
    const d=parsed.data;
    const { data, error }=await sb.from("projects").insert({slug:d.slug,title:d.title,category:d.category,description:d.description,live_url:d.liveUrl??null,featured:d.featured}).select("*").single();
    if(error) return { status:400, error:error.message };
    return { status:201, data };
  }
};
