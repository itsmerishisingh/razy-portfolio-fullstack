import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";
import BottomNav from "@/components/connect/bottom-nav";

export const metadata: Metadata = {
  title: { default: "RAZY Connect", template: "%s | RAZY Connect" },
  description:
    "RAZY Connect — find developers and clients, follow, save and chat directly with RAZY by Rishi Singh.",
  robots: { index: false, follow: false },
};

/**
 * Native-app shell for /app: mobile-first column, top bar, fixed bottom nav.
 * The portfolio header/footer hide themselves on /app routes.
 */
export default function ConnectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[560px]" style={{ borderInline: "1px solid var(--line)" }}>
      <header
        className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3"
        style={{ background: "var(--bg)", borderBottom: "1px solid var(--line)" }}
      >
        <Link
          href="/app"
          className="display min-w-0 truncate text-xl font-semibold tracking-tight"
          style={{ color: "var(--ink)", textDecoration: "none" }}
          aria-label="RAZY Connect home"
        >
          RAZY <span className="accent">Connect</span>
        </Link>
        <Link href="/" className="link ml-auto shrink-0 text-sm">
          Portfolio
        </Link>
        <ThemeToggle />
      </header>
      <main
        className="px-4 pt-6"
        style={{ paddingBottom: "calc(6.5rem + env(safe-area-inset-bottom))" }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
