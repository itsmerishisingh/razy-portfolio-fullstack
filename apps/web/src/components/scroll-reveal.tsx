"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll-reveal engine: fades/slides cards, headings and chips in as they
 * enter the viewport, staggered by sibling order. Pure CSS transitions +
 * one IntersectionObserver — no animation library, mobile-smooth.
 * No-JS and reduced-motion visitors always see everything.
 */
const SELECTOR =
  "[data-reveal], main .card:not(.pricing-card), main .reveal, main .chip";

export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-anim");
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          el.classList.add("inview");
          const delay = Number(el.dataset.rd || 0);
          timers.push(
            window.setTimeout(() => el.classList.add("sr-done"), 950 + delay),
          );
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.classList.contains("sr")) return;
        // Skip anything inside the hero (it has its own entrance) and
        // nested targets whose ancestor already reveals as one block.
        if (el.closest(".hero-stagger,.hero-figure")) return;
        const parent = el.parentElement;
        if (parent?.closest(".sr")) return;
        const siblings = parent
          ? Array.from(parent.children).filter((c) => c.matches(SELECTOR))
          : [el];
        const index = Math.max(0, siblings.indexOf(el));
        const delay = Math.min(index, 8) * 80;
        el.dataset.rd = String(delay);
        el.style.setProperty("--rd", `${delay}ms`);
        el.classList.add("sr");
        io.observe(el);
      });
    };
    scan();
    // Catch content that arrives after mount (async lists, accordions).
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [pathname]);
  return null;
}
