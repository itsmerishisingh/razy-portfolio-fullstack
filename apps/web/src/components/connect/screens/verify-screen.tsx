"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { asConnectError, connectApi, setToken } from "@/lib/connect-api";
import { isSetupError, isValidOtp, postAuthRoute } from "@/lib/connect-utils";
import AuthShell from "../auth-shell";
import ResendOtp from "../resend-otp";
import { ErrorNotice, InfoNotice, SetupState } from "../states";

export default function VerifyScreen() {
  return (
    <AuthShell title="Verify your email" sub="Tap the secure link in your email, or enter the 6-digit code if your email shows one.">
      <VerifyForm />
    </AuthShell>
  );
}

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = hash.get("access_token");
    if (!accessToken) return;
    setBusy(true);
    connectApi
      .verifyLink(accessToken, "verify")
      .then(({ token, user }) => {
        if (token && user) {
          setToken(token);
          router.replace(postAuthRoute(user));
        }
      })
      .catch((err) => {
        setError(asConnectError(err).message);
        setBusy(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidOtp(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { token, user } = await connectApi.verifyOtp(email.trim(), code.trim());
      setToken(token);
      router.replace(postAuthRoute(user));
    } catch (err) {
      const apiErr = asConnectError(err);
      if (isSetupError(apiErr.code)) setSetup(true);
      else setError(apiErr.message);
      setBusy(false);
    }
  }

  if (setup) return <SetupState onRetry={() => setSetup(false)} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {info ? <InfoNotice message={info} /> : null}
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
      <label className="field">
        6-digit code
        <input
          className="input text-center text-2xl tracking-[0.4em]"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="000000"
          aria-describedby="otp-expiry"
        />
      </label>
      <p id="otp-expiry" className="muted text-sm">
        Code valid for 10 minutes. Email nahi dikha to Spam / Promotions folder bhi check karo, aur wahan mile to “Not spam” mark kar do.
      </p>
      <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
        {busy ? "Verifying…" : "Verify"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ResendOtp
          email={email.trim()}
          purpose="verify"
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
