import { getSupabaseAdmin } from "../supabase/server-client";
import type { ContactInput } from "../validation/schemas";
export async function insertMessage(input:ContactInput){
  const sb=getSupabaseAdmin(); if(!sb) return null;
  const { data, error } = await sb.from("contact_messages").insert({ name:input.name,email:input.email,subject:input.subject,message:input.message,status:"new" }).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}
export async function listMessages(){
  const sb=getSupabaseAdmin(); if(!sb) return [];
  const { data, error } = await sb.from("contact_messages").select("*").order("created_at",{ascending:false}).limit(200);
  if (error) throw new Error(error.message);
  return data||[];
}
export async function updateMessageStatus(id:string,status:string){
  const sb=getSupabaseAdmin(); if(!sb) return null;
  const { data, error } = await sb.from("contact_messages").update({status}).eq("id",id).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}
