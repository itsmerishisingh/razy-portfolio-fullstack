"use client";
import { useEffect } from "react";
import Script from "next/script";
import { trackEvent } from "@/lib/analytics";

const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-Z9SZ9MN1XD";

/**
 * Analytics for every search/analytics platform, privacy-first:
 * - Vercel Analytics + Speed Insights: cookie-free, no banner needed.
 *   (Enable once in Vercel dashboard > project > Analytics / Speed Insights.)
 * - GA4 loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID is set in Vercel env.
 * - Global click tracking: WhatsApp links, pricing plan buttons, login —
 *   via data-analytics attributes, so future buttons are tracked too.
 */
export default function Analytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest?.("a,button") as HTMLElement | null;
      if (!el) return;
      const href = el.getAttribute("href") || "";
      const tagged = el.getAttribute("data-analytics");
      if (href.includes("wa.me") || href.includes("api.whatsapp.com") || href.startsWith("whatsapp:")) {
        trackEvent("whatsapp_click", { href: href.split("?")[0] });
      } else if (tagged) {
        trackEvent(tagged, { plan: el.getAttribute("data-plan") || "" });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <Script id="vercel-analytics-queue" strategy="afterInteractive">
        {`window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};`}
      </Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      <Script src="/_vercel/speed-insights/script.js" strategy="afterInteractive" />
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
    </>
  );
}
