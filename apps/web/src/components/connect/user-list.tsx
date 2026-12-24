"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { asConnectError, type ConnectApiError, type ProfileCard as ProfileCardData } from "@/lib/connect-api";
import { isSetupError } from "@/lib/connect-utils";
import ProfileCard from "./profile-card";
import { ConnectEmptyState, ErrorNotice, SetupState, SkeletonList } from "./states";

export type QueryState<T> =
  | { status: "loading" }
  | { status: "ok"; data: T }
  | { status: "setup"; error: ConnectApiError }
  | { status: "error"; error: ConnectApiError };

/** Small fetch hook: loading / ok / honest setup state / error, with retry. */
export function useConnectQuery<T>(
  fn: () => Promise<T>,
  deps: unknown[],
  enabled = true,
): { state: QueryState<T>; reload: () => void; setData: (updater: (d: T) => T) => void } {
  const [state, setState] = useState<QueryState<T>>({ status: "loading" });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!enabled) return;
    const mine = ++seq.current;
    setState({ status: "loading" });
    try {
      const data = await fnRef.current();
      if (seq.current === mine) setState({ status: "ok", data });
    } catch (e) {
      if (seq.current !== mine) return;
      const err = asConnectError(e);
      setState(isSetupError(err.code) ? { status: "setup", error: err } : { status: "error", error: err });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    void load();
  }, [load]);

  const setData = useCallback((updater: (d: T) => T) => {
    setState((s) => (s.status === "ok" ? { status: "ok", data: updater(s.data) } : s));
  }, []);

  return { state, reload: load, setData };
}

export function ProfileList({
  users,
  selfId,
  emptyTitle,
  emptyBody,
  emptyAction,
  onToggle,
}: {
  users: ProfileCardData[];
  selfId?: string | null;
  emptyTitle: string;
  emptyBody?: string;
  emptyAction?: React.ReactNode;
  onToggle?: (kind: "follow" | "save", active: boolean, userId: string) => void;
}) {
  if (users.length === 0) {
    return (
      <ConnectEmptyState title={emptyTitle} action={emptyAction}>
        {emptyBody}
      </ConnectEmptyState>
    );
  }
  return (
    <div className="space-y-3">
      {users.map((u) => (
        <ProfileCard key={u.userId} profile={u} isSelf={u.userId === selfId} onToggle={onToggle} />
      ))}
    </div>
  );
}

/** Renders loading/setup/error for a users query, or the list when ok. */
export function UsersQueryView({
  state,
  reload,
  selfId,
  emptyTitle,
  emptyBody,
  emptyAction,
  onToggle,
}: {
  state: QueryState<{ users: ProfileCardData[] }>;
  reload: () => void;
  selfId?: string | null;
  emptyTitle: string;
  emptyBody?: string;
  emptyAction?: React.ReactNode;
  onToggle?: (kind: "follow" | "save", active: boolean, userId: string) => void;
}) {
  if (state.status === "loading") return <SkeletonList />;
  if (state.status === "setup") return <SetupState onRetry={reload} />;
  if (state.status === "error")
    return (
      <div className="space-y-3">
        <ErrorNotice message={state.error.message} />
        <button type="button" onClick={reload} className="btn-outline">
          Try again
        </button>
      </div>
    );
  return (
    <ProfileList
      users={state.data.users}
      selfId={selfId}
      emptyTitle={emptyTitle}
      emptyBody={emptyBody}
      emptyAction={emptyAction}
      onToggle={onToggle}
    />
  );
}

export function RoleFilter({
  value,
  onChange,
}: {
  value: "all" | "developer" | "client";
  onChange: (v: "all" | "developer" | "client") => void;
}) {
  const options = [
    ["all", "All"],
    ["developer", "Developers"],
    ["client", "Clients"],
  ] as const;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by role">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className="rounded-[3px] border px-3 py-1.5 text-sm font-semibold cursor-pointer"
          style={
            value === v
              ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" }
              : { background: "var(--surface)", color: "var(--ink)", borderColor: "var(--line)" }
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function ScreenTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-1 text-3xl font-semibold">{title}</h1>
      {sub ? <p className="muted mt-2 text-sm leading-6">{sub}</p> : null}
    </div>
  );
}
