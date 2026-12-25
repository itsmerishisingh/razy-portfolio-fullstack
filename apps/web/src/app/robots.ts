import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * GEO/AIO: AI search and assistant crawlers are explicitly allowed on
 * public pages (so ChatGPT, Claude, Perplexity etc. can cite RAZY),
 * while admin, login, API and private RAZY Connect pages stay blocked
 * for every crawler, AI or not.
 */
const privatePaths = [
  "/admin",
  "/login",
  "/api/",
  "/app/login",
  "/app/create",
  "/app/verify",
  "/app/forgot",
  "/app/onboarding",
  "/app/chat",
  "/app/profile",
  "/app/saved",
  "/app/following",
  "/app/search",
];

/**
 * Every major search engine, explicitly allowed on public pages.
 * DuckDuckGo, Ecosia and Brave largely use Bing's index, so Bing +
 * IndexNow covers them; Yandex and Baidu crawl on their own.
 */
const searchCrawlers = [
  "Googlebot",
  "Bingbot", // Bing + DuckDuckGo + Ecosia + Brave (shared index)
  "DuckDuckBot",
  "YandexBot",
  "Baiduspider",
  "Applebot", // Siri / Spotlight
  "Slurp", // Yahoo
  "MojeekBot",
  "PetalBot", // Huawei Petal Search
  "Sogou web spider",
  "SeznamBot",
  "Qwantify",
];

const aiCrawlers = [
  "GPTBot", // OpenAI training/index
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT browsing on user request
  "ClaudeBot", // Anthropic
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot", // Perplexity search
  "Perplexity-User",
  "Google-Extended", // Gemini / AI Overviews training control
  "Applebot-Extended", // Apple Intelligence
  "Meta-ExternalAgent", // Meta AI
  "CCBot", // Common Crawl (feeds many AI models)
  "cohere-ai",
  "Amazonbot",
  "YouBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      ...searchCrawlers.map((userAgent) => ({ userAgent, allow: "/", disallow: privatePaths })),
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/", disallow: privatePaths })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
