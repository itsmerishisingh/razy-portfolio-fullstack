"use client";
import { useEffect, useRef, useState } from "react";
import { services as bundledServices } from "@/lib/data/services";

/** Rolling-digit price: each digit rolls up into place when scrolled into view. */
function RollingPrice({ value, plus }: { value: number; plus?: boolean }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const formatted = value.toLocaleString("en-IN");
  return (
    <span ref={ref} aria-label={`₹${formatted}${plus ? " plus" : ""}`} style={{ display: "inline-flex", alignItems: "baseline" }}>
      <span aria-hidden="true">₹</span>
      {formatted.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span
            key={i}
            aria-hidden="true"
            style={{ display: "inline-block", height: "1em", overflow: "hidden", lineHeight: 1 }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: active ? `translateY(-${Number(ch)}em)` : "translateY(0)",
                transition: `transform ${0.9 + i * 0.12}s cubic-bezier(0.22,1.2,0.36,1)`,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d} style={{ height: "1em", lineHeight: 1 }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">
            {ch}
          </span>
        ),
      )}
      {plus ? <span aria-hidden="true">+</span> : null}
    </span>
  );
}

export default function PricingCards() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  const [services, setServices] = useState(bundledServices);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const j = await (await fetch("/api/v1/services", { cache: "no-store" })).json();
        if (alive && j.ok && Array.isArray(j.data.items) && j.data.items.length) setServices(j.data.items);
      } catch { /* bundled fallback stays */ }
    };
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, 10000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid items-stretch gap-4 md:grid-cols-3">
      {services.map((s, i) => {
        const popular = s.slug === "website-admin";
        const priceLabel =
          s.priceLabel ||
          `₹${s.price.toLocaleString("en-IN")}${s.slug === "full-stack-saas" ? "+" : ""}`;
        return (
          <article
            key={s.slug}
            className="card relative flex flex-col p-6"
            style={{
              borderColor: popular ? "var(--accent)" : undefined,
              borderWidth: popular ? 2 : undefined,
              opacity: shown ? 1 : 0,
              transform: shown
                ? popular
                  ? "translateY(-8px) scale(1.02)"
                  : "translateY(0) scale(0.99)"
                : "translateY(28px) scale(0.96)",
              transition: `opacity 0.6s ease ${i * 0.12}s, transform 0.7s cubic-bezier(0.34,1.45,0.64,1) ${i * 0.12}s`,
            }}
          >
            {popular ? (
              <span
                className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[0.65rem] font-bold tracking-widest uppercase"
                style={{ background: "var(--accent)", color: "#FFF7ED", borderRadius: 999 }}
              >
                Popular
              </span>
            ) : null}
            <p className="eyebrow">{s.name}</p>
            <p className="display mt-2 text-4xl font-semibold">
              <RollingPrice value={s.price} plus={s.slug === "full-stack-saas"} />
            </p>
            <p className="muted mt-3 text-sm leading-6">{s.note}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {s.includes.map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flexShrink: 0, marginTop: 3 }}
                  >
                    <path d="M4 12.5l5 5L20 6.5" />
                  </svg>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
            <a
              href={`https://wa.me/919576670977?text=${encodeURIComponent(
                `Hi RAZY, mujhe ${s.name} plan (${priceLabel}) chahiye`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className={popular ? "btn-accent mt-6 text-center" : "btn-outline mt-6 text-center"}
              aria-label={`Start with ${s.name} plan on WhatsApp`}
              data-analytics="pricing_plan_click"
              data-plan={s.slug}
            >
              Start with this plan
            </a>
          </article>
        );
      })}
    </div>
  );
}
