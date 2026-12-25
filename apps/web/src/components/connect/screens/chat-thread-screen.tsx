"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  asConnectError,
  connectApi,
  type ChatMessage,
  type ConnectUser,
  type ProfileCard as ProfileCardData,
} from "@/lib/connect-api";
import { isSetupError } from "@/lib/connect-utils";
import AuthGuard from "../auth-guard";
import ConnectBadge from "../badge";
import { Avatar } from "../profile-card";
import { ConnectEmptyState, ErrorNotice, SetupState, SkeletonList } from "../states";

export default function ChatThreadScreen({ conversationId }: { conversationId: string }) {
  return (
    <AuthGuard>
      {(user) => <ThreadInner conversationId={conversationId} user={user} />}
    </AuthGuard>
  );
}

function ThreadInner({
  conversationId,
  user,
}: {
  conversationId: string;
  user: ConnectUser;
}) {
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [other, setOther] = useState<ProfileCardData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const firstLoad = useRef(true);

  const load = useCallback(
    async (silent = false) => {
      try {
        const { messages: list } = await connectApi.messages(conversationId);
        setMessages(list);
        setLoadError(null);
        setSetup(false);
      } catch (e) {
        if (silent && !firstLoad.current) return; // keep showing last good thread
        const err = asConnectError(e);
        if (isSetupError(err.code)) setSetup(true);
        else setLoadError(err.message);
      } finally {
        firstLoad.current = false;
      }
    },
    [conversationId],
  );

  useEffect(() => {
    void load();
    // Best-effort header: find the other person from the conversation list.
    connectApi
      .conversations()
      .then(({ conversations }) => {
        const found = conversations.find((c) => c.id === conversationId);
        if (found) setOther(found.otherUser);
      })
      .catch(() => undefined);
    const t = setInterval(() => void load(true), 4000);
    return () => clearInterval(t);
  }, [load, conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages?.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const { message } = await connectApi.sendMessage(conversationId, body);
      setMessages((m) => [...(m ?? []), message]);
      setDraft("");
    } catch (err) {
      const apiErr = asConnectError(err);
      if (isSetupError(apiErr.code)) setSetup(true);
      else setSendError(apiErr.message);
    } finally {
      setSending(false);
    }
  }

  if (setup) return <SetupState onRetry={() => void load()} />;

  return (
    <div
      className="flex flex-col"
      style={{ minHeight: "calc(100dvh - 9.75rem - env(safe-area-inset-bottom))" }}
    >
      <div className="mb-4 flex shrink-0 items-center gap-3">
        <Link href="/app/chat" className="link shrink-0 text-sm">
          ← Chat
        </Link>
        {other ? (
          <>
            <Avatar profile={other} size={36} />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2">
                <Link
                  href={`/app/profile/${encodeURIComponent(other.username)}`}
                  className="display truncate text-lg font-semibold"
                  style={{ color: "var(--ink)", textDecoration: "none" }}
                >
                  {other.displayName}
                </Link>
                <ConnectBadge badge={other.badge} />
              </p>
              <p className="muted truncate text-xs">@{other.username}</p>
            </div>
          </>
        ) : (
          <p className="display text-lg font-semibold">Conversation</p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
      {messages === null && !loadError ? <SkeletonList rows={2} /> : null}
      {loadError ? (
        <div className="space-y-3">
          <ErrorNotice message={loadError} />
          <button type="button" onClick={() => void load()} className="btn-outline cursor-pointer">
            Try again
          </button>
        </div>
      ) : null}
      {messages !== null && messages.length === 0 ? (
        <ConnectEmptyState title="No messages yet">
          Say hello — messages you send will appear here.
        </ConnectEmptyState>
      ) : null}
      {messages !== null && messages.length > 0 ? (
        <div className="space-y-2" aria-live="polite">
          {messages.map((m) => {
            const mine = m.senderId === user.id;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-[82%] rounded-[3px] border px-3 py-2 text-sm leading-6 break-words whitespace-pre-wrap"
                  style={
                    mine
                      ? { background: "var(--accent)", color: "#FFF7ED", borderColor: "var(--accent)" }
                      : { background: "var(--surface)", color: "var(--ink)", borderColor: "var(--line)" }
                  }
                >
                  {m.body}
                  <span
                    className="mt-1 block text-[0.65rem]"
                    style={{ color: mine ? "#FFE4D6" : "var(--muted)" }}
                  >
                    {new Date(m.createdAt).toLocaleTimeString(undefined, {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      ) : null}

      </div>
      {sendError ? (
        <div className="mt-4">
          <ErrorNotice message={sendError} />
        </div>
      ) : null}
      <form
        onSubmit={send}
        className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-10 mt-3 flex shrink-0 items-end gap-2"
        style={{ background: "var(--bg)", borderTop: "1px solid var(--line)", paddingTop: 8, paddingBottom: 8 }}
      >
        <label className="sr-only" htmlFor="chat-draft">
          Message
        </label>
        <textarea
          id="chat-draft"
          className="input min-w-0 flex-1 resize-none"
          rows={2}
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(e);
            }
          }}
          placeholder="Write a message…"
        />
        <button type="submit" className="btn-accent shrink-0 cursor-pointer" disabled={sending || !draft.trim()}>
          {sending ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  );
}
