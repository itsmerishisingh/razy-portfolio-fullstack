import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Analytics from "@/components/analytics";
import ScrollReveal from "@/components/scroll-reveal";
import { siteUrl, siteName, ogImage } from "@/lib/seo";
const fraunces = Fraunces({ subsets:["latin"], variable:"--font-fraunces", display:"swap" });
const inter = Inter({ subsets:["latin"], variable:"--font-inter", display:"swap" });
const description = "Rishi Singh (RAZY) — website developer in Ranchi, Jharkhand. Full Stack Developer & Product/Brand Designer building websites, web apps and Android apps. Websites from ₹5,999, remote worldwide.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default:"RAZY — Rishi Singh | Website Developer in Ranchi, Full Stack Developer & Designer", template:"%s | RAZY — Rishi Singh" },
  description,
  keywords: ["website developer Ranchi","web developer Ranchi","Rishi Singh","RAZY","full stack developer India","website design Ranchi","freelance web developer Jharkhand"],
  authors: [{ name: "Rishi Singh", url: siteUrl }],
  creator: "Rishi Singh",
  alternates:{ canonical:"/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph:{ title:"RAZY — Rishi Singh | Website Developer in Ranchi", description, type:"website", url:siteUrl, siteName, locale:"en_IN", images:[ogImage] },
  twitter:{ card:"summary_large_image", title:"RAZY — Rishi Singh | Website Developer in Ranchi", description, images:[ogImage.url] },
  icons:{ icon:[{url:"/favicon-32.png",sizes:"32x32",type:"image/png"},{url:"/icon-192.png",sizes:"192x192",type:"image/png"}], apple:"/apple-touch-icon.png" },
  manifest:"/manifest.webmanifest",
  // Search-engine ownership verification, ready for every engine.
  // Google + Bing codes are baked in as defaults (public meta values);
  // Vercel env can still override them (see .env.example).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "QVP5tTIeJSz-9AyJkvOYRP5gJEB9eEKJcPStlvOoMb0",
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    other: {
      "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION || "23243C29ED8111B8C78CC1CA2E7F25CC",
      ...(process.env.NEXT_PUBLIC_BAIDU_VERIFICATION ? { "baidu-site-verification": process.env.NEXT_PUBLIC_BAIDU_VERIFICATION } : {}),
    },
  },
};
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Rishi Singh",
      alternateName: "RAZY",
      description: "Rishi Singh is a Full Stack Developer and Product & Brand Designer based in Ranchi, Jharkhand, India, and the founder of RAZY (RISHII STUDIOS). He builds websites, web apps, Android apps and brand identities, working remotely worldwide since 2025.",
      url: siteUrl,
      image: `${siteUrl}/rishi.jpg`,
      knowsAbout: ["Web development","Full-stack development","Android app development","UI/UX design","Logo design","Branding","Next.js","React","Kotlin"],
      knowsLanguage: ["en","hi"],
      email: "officialrishiistudios@gmail.com",
      jobTitle: "Full Stack Developer | Product & Brand Designer",
      worksFor: { "@id": `${siteUrl}/#business` },
      address: { "@type": "PostalAddress", addressLocality: "Ranchi", addressRegion: "Jharkhand", addressCountry: "IN" },
      sameAs: [
        "https://github.com/itsmerishisingh",
        "https://www.linkedin.com/in/rishi-singh-ray",
        "https://instagram.com/razyofficiall",
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#business`,
      name: "RAZY (RISHII STUDIOS)",
      alternateName: "RAZY",
      description: "RAZY is the freelance brand of Rishi Singh in Ranchi, Jharkhand, India, building websites from ₹5,999, websites with admin panels for ₹12,999 and full-stack SaaS products from ₹25,000+, plus Android apps, UI/UX design and branding. Remote worldwide.",
      url: siteUrl,
      logo: `${siteUrl}/icon-512.png`,
      contactPoint: { "@type": "ContactPoint", contactType: "sales", email: "officialrishiistudios@gmail.com", url: `${siteUrl}/contact`, availableLanguage: ["en","hi"] },
      email: "officialrishiistudios@gmail.com",
      founder: { "@id": `${siteUrl}/#person` },
      priceRange: "₹5,999+",
      address: { "@type": "PostalAddress", addressLocality: "Ranchi", addressRegion: "Jharkhand", addressCountry: "IN" },
      areaServed: ["Ranchi", "Jharkhand", "India", "Worldwide (remote)"],
      hasOfferCatalog: { "@type": "OfferCatalog", name: "RAZY services and pricing", url: `${siteUrl}/services` },
      makesOffer: [
        { "@type": "Offer", name: "Single-page website", price: "5999", priceCurrency: "INR" },
        { "@type": "Offer", name: "Website with admin panel", price: "12999", priceCurrency: "INR" },
        { "@type": "Offer", name: "Full-stack SaaS A-to-Z", priceSpecification: { "@type": "PriceSpecification", minPrice: "25000", priceCurrency: "INR" } },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      alternateName: "RAZY",
      url: siteUrl,
      inLanguage: "en-IN",
      publisher: { "@id": `${siteUrl}/#person` },
    },
  ],
};
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable}`}>
  <body><script dangerouslySetInnerHTML={{__html:themeScript}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
  <a href="#main" className="skip-link">Skip to content</a><Header/>
  <div id="main">{children}</div><Footer/><Analytics/><ScrollReveal/></body></html>;
}
