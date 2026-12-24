import { badgeMeta, type BadgeKind } from "@/lib/connect-utils";

/**
 * Role badge — visually distinct per kind:
 * Client = outline ink, Developer = vermilion filled, Admin = ink filled + shield.
 */
export default function ConnectBadge({ badge }: { badge: BadgeKind | string | null | undefined }) {
  const meta = badgeMeta(badge);
  const style: React.CSSProperties =
    meta.tone === "accent"
      ? { background: "var(--accent)", color: "#FFF7ED", border: "1px solid var(--accent)" }
      : meta.tone === "ink"
        ? { background: "var(--ink)", color: "var(--bg)", border: "1px solid var(--ink)" }
        : { background: "transparent", color: "var(--ink)", border: "1px solid var(--ink)" };
  return (
    <span
      style={style}
      className="inline-flex shrink-0 items-center gap-1 rounded-[3px] px-2 py-0.5 text-[0.68rem] font-semibold tracking-wide uppercase"
    >
      {meta.icon === "shield" ? (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zm-1.2 13.6l5.4-5.4-1.4-1.4-4 4-1.6-1.6-1.4 1.4 3 3z" />
        </svg>
      ) : null}
      {meta.label}
    </span>
  );
}
