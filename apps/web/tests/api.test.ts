import { describe,it,expect,beforeEach } from "vitest";
import { GET as health } from "@/app/api/v1/health/route";
import { POST as contact } from "@/app/api/v1/contact/route";
import { GET as adminStats } from "@/app/api/v1/admin/stats/route";
import { GET as adminMe } from "@/app/api/v1/admin/me/route";
import { GET as adminMessages } from "@/app/api/v1/admin/messages/route";
import { GET as adminLive, POST as adminLivePost } from "@/app/api/v1/admin/live/route";
import { __resetRateLimit } from "@/server/middleware/rate-limit";
function req(body:unknown,ip="1.2.3.4"){ return new Request("http://localhost/api/v1/contact",{method:"POST",headers:{"Content-Type":"application/json","x-forwarded-for":ip},body:JSON.stringify(body)}); }
describe("API routes (no env configured)",()=>{ beforeEach(()=>__resetRateLimit());
  it("health returns ok envelope",async()=>{ const r=await health(); expect(r.status).toBe(200);
    const j=await r.json(); expect(j.ok).toBe(true); expect(j.data.status).toBe("ok"); expect(j.data.supabaseConfigured).toBe(false); });
  it("contact invalid body -> 400",async()=>{ const r=await contact(req({name:"T",email:"bad",subject:"x",message:"hi"})); expect(r.status).toBe(400); });
  it("contact valid but unconfigured -> honest 503",async()=>{
    const r=await contact(req({name:"Test User",email:"a@b.com",subject:"Website enquiry",message:"I need a website for my shop.",website:""},"5.6.7.8"));
    expect(r.status).toBe(503); const j=await r.json(); expect(j.ok).toBe(false); expect(j.error).toContain("officialrishiistudios@gmail.com"); });
  it("admin stats without auth -> 401",async()=>{
    const r=await adminStats(new Request("http://localhost/api/v1/admin/stats")); expect(r.status).toBe(401); });
  it("admin me/messages without auth -> 401",async()=>{
    expect((await adminMe(new Request("http://localhost/api/v1/admin/me"))).status).toBe(401);
    expect((await adminMessages(new Request("http://localhost/api/v1/admin/messages"))).status).toBe(401); });
  it("admin live GET/POST without auth -> 401",async()=>{
    expect((await adminLive(new Request("http://localhost/api/v1/admin/live"))).status).toBe(401);
    expect((await adminLivePost(new Request("http://localhost/api/v1/admin/live",{method:"POST",body:JSON.stringify({entity:"projects",op:"delete",id:"x"})}))).status).toBe(401); });
});
