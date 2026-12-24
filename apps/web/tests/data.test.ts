import { describe,it,expect } from "vitest";
import { projects } from "@/lib/data/projects"; import { services } from "@/lib/data/services";
import { ok, fail } from "@/server/http/responses";
describe("data integrity",()=>{
  it("project slugs are unique and url-safe",()=>{
    expect(new Set(projects.map(p=>p.slug)).size).toBe(projects.length);
    for(const p of projects) expect(p.slug).toMatch(/^[a-z0-9-]+$/);
  });
  it("has 28 projects, 6 featured",()=>{ expect(projects.length).toBe(28); expect(projects.filter(p=>p.featured).length).toBe(6); });
  it("pricing values are exact",()=>{ expect(services.map(s=>s.price)).toEqual([5999,12999,25000]); });
});
describe("response envelope",()=>{
  it("ok wraps data",async()=>{ const j=await ok({a:1}).json(); expect(j).toEqual({ok:true,data:{a:1},error:null}); });
  it("fail wraps error with status",async()=>{ const r=fail("nope",404); expect(r.status).toBe(404); const j=await r.json(); expect(j.ok).toBe(false); expect(j.error).toBe("nope"); });
});
