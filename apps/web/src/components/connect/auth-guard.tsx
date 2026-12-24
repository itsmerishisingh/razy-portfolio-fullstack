"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  asConnectError,
  clearToken,
  connectApi,
  getToken,
  type ConnectApiError,
  type ConnectUser,
} from "@/lib/connect-api";
import { isSetupError } from "@/lib/connect-utils";
import { SetupState, SkeletonList } from "./states";

export type AuthState =
  | { status: "loading" }
  | { status: "authed"; user: ConnectUser }
  | { status: "guest" }
  | { status: "setup"; error: ConnectApiError };

/** Loads the current Connect user from the stored token. Never invents a session. */
export function useConnectAuth(): { auth: AuthState; reload: () => void; logout: () => void } {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  const load = useCallback(async () => {
    if (!getToken()) {
      setAuth({ status: "guest" });
      return;
    }
    setAuth({ status: "loading" });
    try {
      const { user } = await connectApi.me();
      setAuth({ status: "authed", user });
    } catch (e) {
      const err = asConnectError(e);
      if (isSetupError(err.code)) {
        setAuth({ status: "setup", error: err });
      } else {
        // Token rejected (expired/invalid) — drop it and treat as guest.
        clearToken();
        setAuth({ status: "guest" });
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const logout = useCallback(() => {
    clearToken();
    setAuth({ status: "guest" });
  }, []);

  return { auth, reload: load, logout };
}

/**
 * Gate for signed-in-only screens (saved/following/chat/profile/onboarding).
 * Guests are sent to login; an unreachable backend shows the setup state.
 */
export default function AuthGuard({
  children,
}: {
  children: (user: ConnectUser, logout: () => void) => React.ReactNode;
}) {
  const { auth, reload, logout } = useConnectAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.status === "guest") router.replace("/app/login?notice=login-required");
  }, [auth.status, router]);

  if (auth.status === "loading" || auth.status === "guest") return <SkeletonList rows={2} />;
  if (auth.status === "setup") return <SetupState onRetry={reload} />;
  return <>{children(auth.user, logout)}</>;
}
