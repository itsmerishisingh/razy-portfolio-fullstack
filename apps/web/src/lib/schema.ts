import { siteUrl } from "@/lib/seo";
import { faqs } from "@/lib/data/faq";
import { services } from "@/lib/data/services";

/**
 * Structured-data builders for AEO (answer engines), GEO/AIO (AI search)
 * and SXO (search experience). Every fact here mirrors visible page
 * content — no ratings, reviews or claims that are not on the site.
 */

export const personId = `${siteUrl}/#person`;
export const businessId = `${siteUrl}/#business`;
export const websiteId = `${siteUrl}/#website`;

type Json = Record<string, unknown>;

export function breadcrumbSchema(items: Array<{ name: string; path: string }>): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteUrl}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function faqSchema(list: Array<{ q: string; a: string }> = faqs): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${siteUrl}/faq#faq`,
    inLanguage: "en-IN",
    author: { "@id": personId },
    mainEntity: list.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** WebPage with SpeakableSpecification so voice assistants can read the direct answer. */
export function webPageSchema(opts: { name: string; description: string; path: string; type?: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": opts.type ?? "WebPage",
    "@id": `${siteUrl}${opts.path === "/" ? "" : opts.path}#webpage`,
    url: `${siteUrl}${opts.path === "/" ? "" : opts.path}`,
    name: opts.name,
    description: opts.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": websiteId },
    about: { "@id": personId },
    author: { "@id": personId },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".speakable"],
    },
  };
}

/** One Service entry per pricing plan, prices exactly as shown on the site. */
export function serviceSchemas(): Json[] {
  return services.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}/services#${s.slug}`,
    name: s.name,
    description: s.note,
    serviceType: s.name,
    provider: { "@id": businessId },
    areaServed: ["Ranchi", "Jharkhand", "India", "Worldwide (remote)"],
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/services`,
      priceCurrency: "INR",
      ...(s.slug === "full-stack-saas"
        ? { priceSpecification: { "@type": "PriceSpecification", minPrice: s.price, priceCurrency: "INR" } }
        : { price: s.price }),
      availability: "https://schema.org/InStock",
      itemOffered: { "@type": "Service", name: s.name },
    },
  }));
}

export const processSteps = [
  { name: "Enquiry", text: "Tell RAZY what you want to build, by contact form, email or RAZY Connect chat." },
  { name: "Scope & price", text: "Features, final price and timeline are confirmed in writing before work starts." },
  { name: "Build", text: "Design and development with progress updates while the website or app is built." },
  { name: "Launch & handover", text: "Deployment, basic SEO setup, and guidance on how to update your site." },
];

export function howToSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${siteUrl}/services#how-to-start`,
    name: "How to start a website project with RAZY",
    description:
      "Four steps to build a website with Rishi Singh (RAZY), website developer in Ranchi: enquiry, scope and price confirmation, build, then launch and handover.",
    inLanguage: "en-IN",
    step: processSteps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
      url: `${siteUrl}/services#how-it-works`,
    })),
  };
}
