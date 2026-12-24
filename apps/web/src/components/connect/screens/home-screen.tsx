"use client";
import { useState } from "react";
import Link from "next/link";
import { connectApi } from "@/lib/connect-api";
import { useConnectAuth } from "../auth-guard";
import { RoleFilter, ScreenTitle, UsersQueryView, useConnectQuery } from "../user-list";

export default function HomeScreen() {
  const [role, setRole] = useState<"all" | "developer" | "client">("all");
  const { auth } = useConnectAuth();
  const { state, reload } = useConnectQuery(
    () => connectApi.feed(role === "all" ? undefined : role),
    [role],
  );
  const selfId = auth.status === "authed" ? auth.user.id : null;

  return (
    <div>
      <ScreenTitle
        eyebrow="RAZY Connect"
        title="Find people to build with"
        sub="Developers and clients in one place. Follow, save, and message directly."
      />
      {auth.status === "guest" ? (
        <div className="card mb-5 p-5">
          <p className="display text-xl font-semibold">Build with RAZY</p>
          <p className="muted mt-1 text-sm leading-6">
            Create a free account to message, follow and save developers and clients.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/app/create" className="btn-accent">
              Create account
            </Link>
            <Link href="/app/login" className="btn-outline">
              Log in
            </Link>
          </div>
        </div>
      ) : null}
      <div className="mb-4">
        <RoleFilter value={role} onChange={setRole} />
      </div>
      <UsersQueryView
        state={state}
        reload={reload}
        selfId={selfId}
        emptyTitle={
          role === "client"
            ? "No clients yet — be the first"
            : "No developers yet — be the first"
        }
        emptyBody="When people join RAZY Connect and finish their profile, they will show up here."
        emptyAction={
          <Link href="/app/create" className="btn-accent">
            Join RAZY Connect
          </Link>
        }
      />
    </div>
  );
}
