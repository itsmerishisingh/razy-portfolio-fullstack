import { describe,it,expect,beforeEach } from "vitest";
import { rateLimit, __resetRateLimit } from "@/server/middleware/rate-limit";
describe("rateLimit",()=>{ beforeEach(()=>__resetRateLimit());
  it("allows up to limit then blocks",()=>{
    for(let i=0;i<5;i++) expect(rateLimit("k",5,600000,1000+i).allowed).toBe(true);
    expect(rateLimit("k",5,600000,2000).allowed).toBe(false);
  });
  it("window slides",()=>{ expect(rateLimit("k",1,1000,0).allowed).toBe(true);
    expect(rateLimit("k",1,1000,500).allowed).toBe(false);
    expect(rateLimit("k",1,1000,1500).allowed).toBe(true); });
});
