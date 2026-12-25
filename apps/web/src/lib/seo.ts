import type { Metadata } from "next";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.razy.dpdns.org";
export const siteName = "RAZY — Rishi Singh";
export const ogImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "RAZY — Rishi Singh, Full Stack Developer & Designer, Ranchi" };

/** Per-page metadata with its own canonical, Open Graph and Twitter card. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const url = `${siteUrl}${opts.path === "/" ? "" : opts.path}`;
  const fullTitle = `${opts.title} | ${siteName}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: fullTitle,
      description: opts.description,
      type: opts.type ?? "website",
      url,
      siteName,
      locale: "en_IN",
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description: opts.description, images: [ogImage.url] },
  };
}
