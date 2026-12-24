"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { asConnectError, connectApi } from "@/lib/connect-api";
import { isSetupError, noticeMessage, redirectForError } from "@/lib/connect-utils";
import AuthShell from "../auth-shell";
import { ErrorNotice, InfoNotice, SetupState } from "../states";

export default function CreateScreen() {
  return (
    <AuthShell
      title="Create account"
      sub="Join RAZY Connect as a developer or a client. We will email you a 6-digit code to verify."
    >
      <CreateForm />
    </AuthShell>
  );
}

function CreateForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupMsg, setSetupMsg] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const notice = noticeMessage(params.get("notice"));

  async function checkEmail() {
    if (!email.includes("@")) return;
    try {
      const r = await connectApi.checkEmail(email.trim());
      setHint(r.exists ? "An account with this email already exists — log in instead." : null);
    } catch {
      setHint(null);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSetupMsg(null);
    try {
      await connectApi.create(name.trim(), email.trim(), password);
      router.replace(`/app/verify?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      const apiErr = asConnectError(err);
      const target = redirectForError(apiErr.code, { email: email.trim(), redirect: apiErr.redirect });
      if (target && apiErr.code === "account_exists") {
        router.replace(target);
        return;
      }
      if (isSetupError(apiErr.code)) {
        setSetupMsg(
          apiErr.code === "email_not_configured"
            ? "RAZY Connect email verification is being set up — account creation will activate once it's live. You can still reach RAZY from the contact page."
            : apiErr.message,
        );
      } else {
        setError(apiErr.message);
      }
      setBusy(false);
    }
  }

  if (setupMsg) return <SetupState message={setupMsg} onRetry={() => setSetupMsg(null)} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice ? <InfoNotice message={notice} /> : null}
      {error ? <ErrorNotice message={error} /> : null}
      <label className="field">
        Your name
        <input
          className="input"
          required
          minLength={2}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
        />
      </label>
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
      {hint ? (
        <p className="muted text-sm">
          {hint}{" "}
          <Link href="/app/login" className="link">
            Log in
          </Link>
        </p>
      ) : null}
      <label className="field">
        Password
        <input
          className="input"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
      </label>
      <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
        {busy ? "Creating…" : "Create account"}
      </button>
      <p className="text-center text-sm">
        Already have an account?{" "}
        <Link href="/app/login" className="link">
          Log in
        </Link>
      </p>
    </form>
  );
}
