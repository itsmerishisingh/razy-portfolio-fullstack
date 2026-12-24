"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { asConnectError, connectApi, setToken } from "@/lib/connect-api";
import { isSetupError, noticeMessage, postAuthRoute, redirectForError } from "@/lib/connect-utils";
import AuthShell from "../auth-shell";
import { ErrorNotice, InfoNotice, SetupState } from "../states";

export default function LoginScreen() {
  return (
    <AuthShell title="Log in" sub="Welcome back to RAZY Connect.">
      <LoginForm />
    </AuthShell>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const notice = noticeMessage(params.get("notice"));

  async function checkEmail() {
    if (!email.includes("@")) return;
    try {
      const r = await connectApi.checkEmail(email.trim());
      setHint(
        !r.exists
          ? "No account for this email yet — submitting will take you to create one."
          : !r.emailVerified
            ? "This email is not verified yet — you will be asked for the code we sent."
            : null,
      );
    } catch {
      setHint(null); // hint only; the real flow below reports errors properly
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSetup(false);
    try {
      const { token, user } = await connectApi.login(email.trim(), password);
      setToken(token);
      router.replace(postAuthRoute(user));
    } catch (err) {
      const apiErr = asConnectError(err);
      const target = redirectForError(apiErr.code, { email: email.trim(), redirect: apiErr.redirect });
      if (target) {
        router.replace(target);
        return;
      }
      if (isSetupError(apiErr.code)) setSetup(true);
      else setError(apiErr.message);
      setBusy(false);
    }
  }

  if (setup) return <SetupState onRetry={() => setSetup(false)} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice ? <InfoNotice message={notice} /> : null}
      {error ? <ErrorNotice message={error} /> : null}
      <label className="field">
        Email
        <input
          className="input"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={checkEmail}
          placeholder="you@example.com"
        />
      </label>
      {hint ? <p className="muted text-sm">{hint}</p> : null}
      <label className="field">
        Password
        <input
          className="input"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
        />
      </label>
      <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href="/app/forgot" className="link">
          Forgot password?
        </Link>
        <Link href="/app/create" className="link">
          Create account
        </Link>
      </div>
    </form>
  );
}
