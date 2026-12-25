import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { breadcrumbSchema, faqSchema, howToSchema, serviceSchemas, webPageSchema } from "@/lib/schema";
import { faqs } from "@/lib/data/faq";
import robots from "@/app/robots";

describe("AEO schema", () => {
  it("FAQPage schema mirrors every visible FAQ", () => {
    const schema = faqSchema() as any;
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(faqs.length);
    expect(schema.mainEntity[0].acceptedAnswer.text).toContain("₹5,999");
  });
  it("answers are direct and quotable length", () => {
    for (const f of faqs) {
      const words = f.a.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(25);
      expect(words).toBeLessThanOrEqual(75);
    }
  });
  it("HowTo has the 4 process steps", () => {
    const schema = howToSchema() as any;
    expect(schema.step).toHaveLength(4);
    expect(schema.step[1].name).toBe("Scope & price");
  });
});

describe("GEO/AIO schema", () => {
  it("Service schema prices are exact, SaaS is a minimum", () => {
    const services = serviceSchemas() as any[];
    expect(services.map((s) => s.offers.price ?? s.offers.priceSpecification.minPrice)).toEqual([5999, 12999, 25000]);
    expect(services.every((s) => s.offers.priceCurrency === "INR")).toBe(true);
  });
  it("WebPage schema carries speakable + author entity", () => {
    const schema = webPageSchema({ name: "FAQ", description: "d", path: "/faq" }) as any;
    expect(schema.speakable.cssSelector).toContain(".speakable");
    expect(schema.author["@id"]).toContain("#person");
  });
  it("llms.txt carries the citable facts", () => {
    const llms = readFileSync(path.resolve(__dirname, "../public/llms.txt"), "utf8");
    for (const fact of ["Rishi Singh", "Ranchi, Jharkhand", "₹5,999", "₹12,999", "₹25,000+", "officialrishiistudios@gmail.com"]) {
      expect(llms).toContain(fact);
    }
  });
});

describe("SXO / robots", () => {
  it("breadcrumb positions are sequential with absolute URLs", () => {
    const schema = breadcrumbSchema([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]) as any;
    expect(schema.itemListElement.map((i: any) => i.position)).toEqual([1, 2]);
    expect(schema.itemListElement[1].item).toBe("https://www.razy.dpdns.org/faq");
  });
  it("AI crawlers allowed on public pages, private paths blocked for all", () => {
    const rules = robots().rules as any[];
    const agents = rules.map((r) => r.userAgent);
    for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect(agents).toContain(bot);
    }
    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toContain("/admin");
      expect(rule.disallow).toContain("/app/chat");
    }
  });
});
