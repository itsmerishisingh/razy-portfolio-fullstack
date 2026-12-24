"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  asConnectError,
  connectApi,
  getToken,
  type ProfileCard as ProfileCardData,
} from "@/lib/connect-api";
import { initials } from "@/lib/connect-utils";
import ConnectBadge from "./badge";

export function Avatar({
  profile,
  size = 44,
}: {
  profile: Pick<ProfileCardData, "displayName" | "username" | "avatarUrl">;
  size?: number;
}) {
  if (profile.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatarUrl}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size, border: "1px solid var(--line)" }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="display flex shrink-0 items-center justify-center rounded-full font-semibold"
      style={{
        width: size,
        height: size,
        background: "var(--accent)",
        color: "#FFF7ED",
        fontSize: Math.max(12, size * 0.36),
      }}
    >
      {initials(profile.displayName, profile.username)}
    </span>
  );
}

export default function ProfileCard({
  profile,
  isSelf = false,
  onToggle,
}: {
  profile: ProfileCardData;
  isSelf?: boolean;
  /** Called after a successful follow/save toggle (lists use it to drop removed rows). */
  onToggle?: (kind: "follow" | "save", active: boolean, userId: string) => void;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(profile.isFollowing);
  const [saved, setSaved] = useState(profile.isSaved);
  const [followers, setFollowers] = useState(profile.followersCount);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function requireLogin(): boolean {
    if (getToken()) return false;
    router.push("/app/login?notice=login-required");
    return true;
  }

  async function toggleFollow() {
    if (requireLogin() || busy) return;
    const next = !following;
    setFollowing(next);
    setFollowers((c) => Math.max(0, c + (next ? 1 : -1)));
    setBusy("follow");
    setError(null);
    try {
      if (next) await connectApi.follow(profile.userId);
      else await connectApi.unfollow(profile.userId);
      onToggle?.("follow", next, profile.userId);
    } catch (e) {
      setFollowing(!next);
      setFollowers((c) => Math.max(0, c + (next ? -1 : 1)));
      setError(asConnectError(e).message);
    } finally {
      setBusy(null);
    }
  }

  async function toggleSave() {
    if (requireLogin() || busy) return;
    const next = !saved;
    setSaved(next);
    setBusy("save");
    setError(null);
    try {
      if (next) await connectApi.save(profile.userId);
      else await connectApi.unsave(profile.userId);
      onToggle?.("save", next, profile.userId);
    } catch (e) {
      setSaved(!next);
      setError(asConnectError(e).message);
    } finally {
      setBusy(null);
    }
  }

  async function message() {
    if (requireLogin() || busy) return;
    setBusy("message");
    setError(null);
    try {
      const { conversation } = await connectApi.createConversation(profile.userId);
      router.push(`/app/chat/${conversation.id}`);
    } catch (e) {
      setError(asConnectError(e).message);
      setBusy(null);
    }
  }

  const btn =
    "rounded-[3px] border px-3 py-1.5 text-sm font-semibold cursor-pointer disabled:opacity-60";
  return (
    <article className="card p-4">
      <div className="flex items-start gap-3">
        <Avatar profile={profile} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/app/profile/${encodeURIComponent(profile.username)}`}
              className="display min-w-0 truncate text-lg leading-snug font-semibold"
              style={{ color: "var(--ink)", textDecoration: "none" }}
            >
              {profile.displayName}
            </Link>
            <ConnectBadge badge={profile.badge} />
          </div>
          <p className="muted truncate text-sm">@{profile.username}</p>
          {profile.bio ? (
            <p className="mt-2 text-sm leading-6 break-words">{profile.bio}</p>
          ) : null}
          <p className="muted mt-2 text-xs">
            {followers} follower{followers === 1 ? "" : "s"} · {profile.followingCount} following
          </p>
        </div>
      </div>
      {!isSelf ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleFollow}
            disabled={busy !== null}
            aria-pressed={following}
            className={btn}
            style={
              following
                ? { borderColor: "var(--line)", background: "transparent", color: "var(--ink)" }
                : { borderColor: "var(--accent)", background: "var(--accent)", color: "#FFF7ED" }
            }
          >
            {following ? "Following" : "Follow"}
          </button>
          <button
            type="button"
            onClick={message}
            disabled={busy !== null}
            className={btn}
            style={{ borderColor: "var(--ink)", background: "transparent", color: "var(--ink)" }}
          >
            {busy === "message" ? "Opening…" : "Message"}
          </button>
          <button
            type="button"
            onClick={toggleSave}
            disabled={busy !== null}
            aria-pressed={saved}
            className={btn}
            style={{ borderColor: "var(--line)", background: "transparent", color: "var(--ink)" }}
          >
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm" style={{ color: "var(--accent)" }}>
          {error}
        </p>
      ) : null}
    </article>
  );
}
