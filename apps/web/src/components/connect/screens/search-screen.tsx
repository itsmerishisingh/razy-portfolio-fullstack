"use client";
import { useEffect, useState } from "react";
import { connectApi } from "@/lib/connect-api";
import { useConnectAuth } from "../auth-guard";
import { ConnectEmptyState } from "../states";
import { RoleFilter, ScreenTitle, UsersQueryView, useConnectQuery } from "../user-list";

export default function SearchScreen() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"all" | "developer" | "client">("all");
  const { auth } = useConnectAuth();

  useEffect(() => {
    const t = setTimeout(() => setQuery(input.trim()), 400);
    return () => clearTimeout(t);
  }, [input]);

  const enabled = query.length >= 2;
  const { state, reload } = useConnectQuery(
    () => connectApi.search(query, role === "all" ? undefined : role),
    [query, role],
    enabled,
  );

  return (
    <div>
      <ScreenTitle eyebrow="RAZY Connect" title="Search" sub="Find developers and clients by name or username." />
      <label className="field">
        Search people
        <input
          className="input"
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Name or @username"
          autoComplete="off"
        />
      </label>
      <div className="mt-4 mb-4">
        <RoleFilter value={role} onChange={setRole} />
      </div>
      {!enabled ? (
        <ConnectEmptyState title="Search RAZY Connect">
          Type at least 2 characters to search by name or username.
        </ConnectEmptyState>
      ) : (
        <UsersQueryView
          state={state}
          reload={reload}
          selfId={auth.status === "authed" ? auth.user.id : null}
          emptyTitle={`No results for “${query}”`}
          emptyBody="Try a different name or username, or clear the role filter."
        />
      )}
    </div>
  );
}
