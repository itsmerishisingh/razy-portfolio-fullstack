"use client";
import Link from "next/link";
import { connectApi } from "@/lib/connect-api";
import AuthGuard from "../auth-guard";
import { ScreenTitle, UsersQueryView, useConnectQuery } from "../user-list";

/** Saved / Following — same shape, different endpoint and empty copy. */
export default function ListScreen({ kind }: { kind: "saved" | "following" }) {
  return (
    <AuthGuard>
      {(user) => <ListInner kind={kind} selfId={user.id} />}
    </AuthGuard>
  );
}

function ListInner({ kind, selfId }: { kind: "saved" | "following"; selfId: string }) {
  const { state, reload, setData } = useConnectQuery(
    () => (kind === "saved" ? connectApi.saved() : connectApi.following()),
    [kind],
  );

  function onToggle(toggleKind: "follow" | "save", active: boolean, userId: string) {
    // Unfollowing from Following / unsaving from Saved removes the row.
    if (!active && ((kind === "following" && toggleKind === "follow") || (kind === "saved" && toggleKind === "save"))) {
      setData((d) => ({ users: d.users.filter((u) => u.userId !== userId) }));
    }
  }

  return (
    <div>
      <ScreenTitle
        eyebrow="RAZY Connect"
        title={kind === "saved" ? "Saved" : "Following"}
        sub={
          kind === "saved"
            ? "People you saved to come back to."
            : "People you follow on RAZY Connect."
        }
      />
      <UsersQueryView
        state={state}
        reload={reload}
        selfId={selfId}
        onToggle={onToggle}
        emptyTitle={kind === "saved" ? "Nothing saved yet" : "Not following anyone yet"}
        emptyBody={
          kind === "saved"
            ? "Tap Save on any profile and it will wait for you here."
            : "Follow developers and clients from the home feed and they will show up here."
        }
        emptyAction={
          <Link href="/app" className="btn-accent">
            Explore people
          </Link>
        }
      />
    </div>
  );
}
