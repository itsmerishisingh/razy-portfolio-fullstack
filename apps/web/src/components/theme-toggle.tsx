"use client";
import { useEffect, useState } from "react";

/**
 * Animated pill toggle: sun in light mode, moon + stars in dark mode.
 * The knob slides smoothly between the two ends.
 */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light mode" : "Dark mode"}
      style={{
        position: "relative",
        width: 58,
        height: 30,
        flexShrink: 0,
        borderRadius: 999,
        border: "1px solid var(--line)",
        cursor: "pointer",
        padding: 0,
        overflow: "hidden",
        background: dark
          ? "linear-gradient(135deg,#1B2340 0%,#2B3358 55%,#3D4470 100%)"
          : "linear-gradient(135deg,#F7C873 0%,#F2A65A 55%,#E8833A 100%)",
        boxShadow: "inset 0 1px 3px rgba(0,0,0,0.25)",
        transition: "background 0.45s ease",
      }}
    >
      {/* stars, visible in dark mode */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          opacity: dark ? 1 : 0,
          transition: "opacity 0.45s ease",
          pointerEvents: "none",
        }}
      >
        {[
          { left: 8, top: 6, size: 3 },
          { left: 16, top: 16, size: 2 },
          { left: 24, top: 8, size: 2 },
          { left: 12, top: 21, size: 2 },
        ].map((s, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              borderRadius: "50%",
              background: "#FFF3C4",
            }}
          />
        ))}
      </span>
      {/* clouds hint in light mode */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          opacity: dark ? 0 : 0.85,
          transition: "opacity 0.45s ease",
          pointerEvents: "none",
        }}
      >
        <span style={{ position: "absolute", right: 7, top: 7, width: 14, height: 6, borderRadius: 999, background: "rgba(255,250,240,0.9)" }} />
        <span style={{ position: "absolute", right: 14, top: 17, width: 10, height: 5, borderRadius: 999, background: "rgba(255,250,240,0.7)" }} />
      </span>
      {/* sliding knob with sun / moon icon */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 2,
          left: 2,
          width: 24,
          height: 24,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: dark ? "#E8EAF6" : "#FFF7E0",
          boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
          transform: `translateX(${dark ? 28 : 0}px)`,
          transition: mounted ? "transform 0.45s cubic-bezier(0.34,1.4,0.64,1), background 0.45s ease" : "none",
        }}
      >
        {dark ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="#3D4470" aria-hidden="true">
            <path d="M20.6 14.2A8.8 8.8 0 1 1 9.8 3.4a7.2 7.2 0 1 0 10.8 10.8z" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8833A" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="#F2A65A" stroke="none" />
            <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19" />
          </svg>
        )}
      </span>
    </button>
  );
}
