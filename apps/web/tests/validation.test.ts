import { describe,it,expect } from "vitest";
import { contactSchema, projectCreateSchema } from "@/server/validation/schemas";
describe("contactSchema",()=>{
  it("accepts valid input",()=>{ expect(contactSchema.safeParse({name:"Test User",email:"a@b.com",subject:"Website",message:"I need a website please.",website:""}).success).toBe(true); });
  it("rejects bad email and short message",()=>{ expect(contactSchema.safeParse({name:"T",email:"nope",subject:"x",message:"hi"}).success).toBe(false); });
  it("rejects filled honeypot",()=>{ expect(contactSchema.safeParse({name:"Test User",email:"a@b.com",subject:"Website",message:"I need a website please.",website:"http://spam"}).success).toBe(false); });
});
describe("projectCreateSchema",()=>{
  it("rejects invalid slug",()=>{ expect(projectCreateSchema.safeParse({slug:"Bad Slug!",title:"Xy",category:"Web",description:"hello world"}).success).toBe(false); });
});
