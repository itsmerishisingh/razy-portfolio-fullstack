"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { asConnectError, connectApi } from "@/lib/connect-api";
import { isSetupError, isValidOtp, redirectForError } from "@/lib/connect-utils";
import AuthShell from "../auth-shell";
import ResendOtp from "../resend-otp";
import { ErrorNotice, InfoNotice, SetupState } from "../states";

export default function ForgotScreen() {
  return (
    <AuthShell
      title="Reset password"
      sub="We will email you a secure link (and code, if shown) to set a new password."
    >
      <ForgotForm />
    </AuthShell>
  );
}

function ForgotForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = hash.get("access_token");
    if (!accessToken) return;
    setBusy(true);
    connectApi
      .verifyLink(accessToken, "reset")
      .then((r) => {
        if (r.resetToken) {
          setResetToken(r.resetToken);
          if (r.email) setEmail(r.email);
          setStep("reset");
          setInfo("Email verified from your link. Set a new password below.");
        }
        setBusy(false);
      })
      .catch((err) => {
        setError(asConnectError(err).message);
        setBusy(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleError(err: unknown): void {
    const apiErr = asConnectError(err);
    const target = redirectForError(apiErr.code, { email: email.trim(), redirect: apiErr.redirect });
    if (target && apiErr.code === "account_not_found") {
      router.replace(target);
      return;
    }
    if (isSetupError(apiErr.code)) setSetup(true);
    else setError(apiErr.message);
    setBusy(false);
  }

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await connectApi.forgot(email.trim());
      setStep("reset");
      setInfo(`We sent a 6-digit code to ${email.trim()}. Code valid for 10 minutes.`);
      setBusy(false);
    } catch (err) {
      handleError(err);
    }
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    if (!resetToken && !isValidOtp(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await connectApi.resetPassword(email.trim(), code.trim(), newPassword, resetToken || undefined);
      router.replace("/app/login?notice=reset");
    } catch (err) {
      handleError(err);
    }
  }

  if (setup) return <SetupState onRetry={() => setSetup(false)} />;

  if (step === "email") {
    return (
      <form onSubmit={requestCode} className="space-y-4">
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
            placeholder="you@example.com"
          />
        </label>
        <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
          {busy ? "Sending code…" : "Send reset code"}
        </button>
        <p className="text-center text-sm">
          Remember it?{" "}
          <Link href="/app/login" className="link">
            Log in
          </Link>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={reset} className="space-y-4">
      {info ? <InfoNotice message={info} /> : null}
      {error ? <ErrorNotice message={error} /> : null}
      <label className="field">
        6-digit code
        <input
          className="input text-center text-2xl tracking-[0.4em]"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required={!resetToken}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="000000"
        />
      </label>
      <p className="muted text-sm">Code valid for 10 minutes.</p>
      <label className="field">
        New password
        <input
          className="input"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
      </label>
      <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
        {busy ? "Updating…" : "Set new password"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ResendOtp
          email={email.trim()}
          purpose="reset"
          onSent={() => {
            setInfo("A new code was sent to your email.");
            setError(null);
          }}
          onError={(msg, isSetup) => (isSetup ? setSetup(true) : setError(msg))}
        />
        <Link href="/app/login" className="link text-sm">
          Back to log in
        </Link>
      </div>
    </form>
  );
}
