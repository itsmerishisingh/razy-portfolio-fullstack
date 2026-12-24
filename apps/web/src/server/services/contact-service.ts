import { contactSchema } from "../validation/schemas";
import { insertMessage } from "../repositories/messages";
import { supabaseConfigured } from "../config/env";
export async function handleContact(body:unknown){
  const parsed=contactSchema.safeParse(body);
  if(!parsed.success) return { status:400, error: parsed.error.issues.map(i=>i.message).join("; ") };
  if(!supabaseConfigured()) return { status:503, error:"Contact form backend is not configured yet. Please email officialrishiistudios@gmail.com instead." };
  const row=await insertMessage(parsed.data);
  return { status:201, data:{ id: row?.id ?? null, received:true } };
}
