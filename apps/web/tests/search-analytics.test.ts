import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import robots from "@/app/robots";

const root = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(root, p), "utf8");
const INDEXNOW_KEY = "6ecb7e0f9c22c0ddbe42d6939e0ea694";

describe("all search engines", () => {
  it("robots explicitly allows every major search crawler, private paths blocked", () => {
    const rules = robots().rules as Array<{ userAgent: string; disallow?: string[] }>;
    const agents = rules.map((r) => r.userAgent);
    for (const bot of ["Googlebot", "Bingbot", "DuckDuckBot", "YandexBot", "Baiduspider", "Applebot"]) {
      expect(agents).toContain(bot);
    }
    for (const rule of rules) {
      expect(rule.disallow).toContain("/admin");
      expect(rule.disallow).toContain("/login");
    }
    expect(robots().sitemap).toContain("/sitemap.xml");
  });

  it("IndexNow key file matches the ping script key", () => {
    expect(read(`public/${INDEXNOW_KEY}.txt`).trim()).toBe(INDEXNOW_KEY);
    expect(read("scripts/indexnow-ping.mjs")).toContain(INDEXNOW_KEY);
    expect(read("scripts/indexnow-ping.mjs")).toContain("api.indexnow.org");
  });

  it("verification meta slots exist for Google, Bing, Yandex, Baidu (env-driven)", () => {
    const layout = read("src/app/layout.tsx");
    for (const env of [
      "NEXT_PUBLIC_GOOGLE_VERIFICATION",
      "NEXT_PUBLIC_BING_VERIFICATION",
      "NEXT_PUBLIC_YANDEX_VERIFICATION",
      "NEXT_PUBLIC_BAIDU_VERIFICATION",
    ]) {
      expect(layout).toContain(env);
    }
    expect(layout).toContain("msvalidate.01");
  });
});

describe("analytics", () => {
  it("cookie-free Vercel analytics + speed insights, GA4 only via env", () => {
    const analytics = read("src/components/analytics.tsx");
    expect(analytics).toContain("/_vercel/insights/script.js");
    expect(analytics).toContain("/_vercel/speed-insights/script.js");
    expect(analytics).toContain("NEXT_PUBLIC_GA_MEASUREMENT_ID");
    expect(read("src/app/layout.tsx")).toContain("<Analytics/>");
  });

  it("key events are wired: pricing, login, contact, whatsapp", () => {
    expect(read("src/components/pricing-cards.tsx")).toContain("pricing_plan_click");
    expect(read("src/components/header.tsx")).toContain("login_click");
    expect(read("src/components/contact-form.tsx")).toContain("contact_form_submit");
    expect(read("src/components/analytics.tsx")).toContain("whatsapp_click");
  });

  it("cache headers for static assets and images", () => {
    const config = read("next.config.ts");
    expect(config).toContain("max-age=31536000, immutable");
    expect(config).toContain("stale-while-revalidate");
  });
});
