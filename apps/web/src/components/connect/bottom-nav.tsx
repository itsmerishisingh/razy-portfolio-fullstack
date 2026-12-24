"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS: { label: string; href: string; path: string }[] = [
  { label: "Home", href: "/app", path: "M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z" },
  {
    label: "Search",
    href: "/app/search",
    path: "M10.5 3a7.5 7.5 0 1 0 4.6 13.3l4.7 4.7 1.4-1.4-4.7-4.7A7.5 7.5 0 0 0 10.5 3zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z",
  },
  { label: "Saved", href: "/app/saved", path: "M6 3h12v18l-6-4.5L6 21z" },
  {
    label: "Following",
    href: "/app/following",
    path: "M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7.6.4a3 3 0 1 0-1.8-5.5 5.5 5.5 0 0 1 0 5.9c.6.1 1.2 0 1.8-.4zM2 20c.6-3.2 3.3-5 6.5-5S14.4 16.8 15 20H2zm15.2-.2c-.3-1.7-1-3.1-2-4.2 3 .2 5.3 1.8 5.8 4.2h-3.8z",
  },
  {
    label: "Chat",
    href: "/app/chat",
    path: "M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-5 4V4a1 1 0 0 1 1-1zm2 4v2h12V7H6zm0 4v2h8v-2H6z",
  },
  {
    label: "Profile",
    href: "/app/profile",
    path: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z",
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  if (href === "/app/profile") return pathname.startsWith("/app/profile");
  if (href === "/app/chat") return pathname.startsWith("/app/chat");
  return pathname === href;
}

export default function BottomNav() {
  const pathname = usePathname() || "/app";
  return (
    <nav
      aria-label="RAZY Connect"
      className="fixed inset-x-0 bottom-0 z-30"
      style={{
        background: "var(--surface)",
        borderTop: "1px solid var(--line)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="mx-auto grid w-full max-w-[560px] grid-cols-6">
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[0.65rem] leading-tight"
              style={{
                color: active ? "var(--accent)" : "var(--muted)",
                fontWeight: active ? 700 : 500,
                textDecoration: "none",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={item.path} />
              </svg>
              <span className="max-w-full truncate">{item.label}</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full"
                style={{ background: active ? "var(--accent)" : "transparent" }}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
