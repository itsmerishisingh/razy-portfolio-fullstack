"use client";
import Link from "next/link";
import { connectApi } from "@/lib/connect-api";
import AuthGuard from "../auth-guard";
import ConnectBadge from "../badge";
import { Avatar } from "../profile-card";
import { ConnectEmptyState, ErrorNotice, SetupState, SkeletonList } from "../states";
import { ScreenTitle, useConnectQuery } from "../user-list";

function when(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) +
    " " +
    d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function ChatListScreen() {
  return (
    <AuthGuard>
      {() => <ChatListInner />}
    </AuthGuard>
  );
}

function ChatListInner() {
  const { state, reload } = useConnectQuery(() => connectApi.conversations(), []);
  return (
    <div>
      <ScreenTitle eyebrow="RAZY Connect" title="Chat" sub="Your conversations with developers and clients." />
      {state.status === "loading" ? <SkeletonList /> : null}
      {state.status === "setup" ? <SetupState onRetry={reload} /> : null}
      {state.status === "error" ? (
        <div className="space-y-3">
          <ErrorNotice message={state.error.message} />
          <button type="button" onClick={reload} className="btn-outline cursor-pointer">
            Try again
          </button>
        </div>
      ) : null}
      {state.status === "ok" ? (
        state.data.conversations.length === 0 ? (
          <ConnectEmptyState
            title="No conversations yet"
            action={
              <Link href="/app" className="btn-accent">
                Find people
              </Link>
            }
          >
            Message a developer or client from their profile and the chat will appear here.
          </ConnectEmptyState>
        ) : (
          <div className="space-y-3">
            {state.data.conversations.map((c) => (
              <Link
                key={c.id}
                href={`/app/chat/${c.id}`}
                className="card flex items-center gap-3 p-4"
                style={{ color: "var(--ink)", textDecoration: "none" }}
              >
                <Avatar profile={c.otherUser} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="display truncate text-lg font-semibold">
                      {c.otherUser.displayName}
                    </span>
                    <ConnectBadge badge={c.otherUser.badge} />
                  </span>
                  <span className="muted block truncate text-sm">
                    {c.lastMessage ? c.lastMessage.body : `@${c.otherUser.username} — say hello`}
                  </span>
                </span>
                <span className="muted shrink-0 text-xs">{when(c.updatedAt)}</span>
              </Link>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
