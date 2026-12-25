/**
 * Privacy-friendly event tracking.
 * - Vercel Analytics (no cookies, no consent banner needed) via window.va
 * - Google Analytics 4 only when NEXT_PUBLIC_GA_MEASUREMENT_ID is set
 * No personal data is sent: only event name + small labels (plan slug etc).
 */
type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    va?: (event: string, data?: unknown) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, data?: EventData) {
  if (typeof window === "undefined") return;
  try {
    window.va?.("event", { name, data });
  } catch { /* analytics must never break the page */ }
  try {
    window.gtag?.("event", name, data ?? {});
  } catch { /* ignore */ }
}
