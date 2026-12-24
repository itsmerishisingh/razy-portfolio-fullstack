"use client";
import Link from "next/link";
import { connectApi } from "@/lib/connect-api";
import { useConnectAuth } from "../auth-guard";
import ProfileCard from "../profile-card";
import { ConnectEmptyState, ErrorNotice, SetupState, SkeletonList } from "../states";
import { ScreenTitle, useConnectQuery } from "../user-list";

export default function PublicProfileScreen({ username }: { username: string }) {
  const { auth } = useConnectAuth();
  const { state, reload } = useConnectQuery(() => connectApi.profile(username), [username]);

  return (
    <div>
      <ScreenTitle eyebrow="RAZY Connect" title={`@${username}`} />
      {state.status === "loading" ? <SkeletonList rows={1} /> : null}
      {state.status === "setup" ? <SetupState onRetry={reload} /> : null}
      {state.status === "error" ? (
        state.error.status === 404 || state.error.code === "not_found" || state.error.code === "user_not_found" ? (
          <ConnectEmptyState
            title="Profile not found"
            action={
              <Link href="/app/search" className="btn-accent">
                Search people
              </Link>
            }
          >
            No RAZY Connect profile uses @{username} yet.
          </ConnectEmptyState>
        ) : (
          <div className="space-y-3">
            <ErrorNotice message={state.error.message} />
            <button type="button" onClick={reload} className="btn-outline cursor-pointer">
              Try again
            </button>
          </div>
        )
      ) : null}
      {state.status === "ok" ? (
        <ProfileCard
          profile={state.data.profile}
          isSelf={auth.status === "authed" && auth.user.id === state.data.profile.userId}
        />
      ) : null}
      <p className="mt-5">
        <Link href="/app" className="link text-sm">
          ← Back to feed
        </Link>
      </p>
    </div>
  );
}
