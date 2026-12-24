"use client";
import Link from "next/link";

/** Honest state shown when the Connect backend is unset/unreachable. Never fakes data. */
export function SetupState({
  onRetry,
  message,
}: {
  onRetry?: () => void;
  message?: string;
}) {
  return (
    <div className="card p-6 text-center sm:p-8" role="status">
      <p className="eyebrow">RAZY Connect</p>
      <p className="display mt-2 text-2xl font-semibold">Almost there</p>
      <p className="muted mx-auto mt-3 max-w-sm text-sm leading-6">
        {message ||
          "RAZY Connect backend is being set up — login/chat will activate once it's live."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button type="button" onClick={onRetry} className="btn-accent">
            Try again
          </button>
        ) : null}
        <Link href="/contact" className="btn-outline">
          Contact RAZY
        </Link>
        <Link href="/" className="link text-sm">
          Back to portfolio
        </Link>
      </div>
    </div>
  );
}

export function ConnectEmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="card p-6 text-center sm:p-8">
      <p className="display text-xl font-semibold">{title}</p>
      {children ? <div className="muted mx-auto mt-2 max-w-sm text-sm leading-6">{children}</div> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card flex items-center gap-3 p-4" aria-hidden="true">
          <div
            className="h-11 w-11 shrink-0 animate-pulse rounded-full"
            style={{ background: "var(--line)" }}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-1/2 animate-pulse rounded" style={{ background: "var(--line)" }} />
            <div className="h-3 w-3/4 animate-pulse rounded" style={{ background: "var(--line)" }} />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-[3px] border px-3 py-2 text-sm leading-6"
      style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
    >
      {message}
    </p>
  );
}

export function InfoNotice({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="card px-3 py-2 text-sm leading-6"
      style={{ borderColor: "var(--accent)" }}
    >
      {message}
    </p>
  );
}
