import { ok, fail } from "@/server/http/responses";
import { handleContact } from "@/server/services/contact-service";
import { rateLimit, clientIp } from "@/server/middleware/rate-limit";
export async function POST(req:Request){
  const rl=rateLimit(`contact:${clientIp(req)}`,5,10*60*1000);
  if(!rl.allowed) return fail("Too many messages. Please try again later or email officialrishiistudios@gmail.com.",429);
  let body:unknown; try{ body=await req.json(); }catch{ return fail("Invalid JSON body",400); }
  try{ const r=await handleContact(body); if("error" in r && r.error) return fail(r.error,r.status); return ok(r.data,r.status); }
  catch{ return fail("Could not store your message. Please email officialrishiistudios@gmail.com.",500); }
}
