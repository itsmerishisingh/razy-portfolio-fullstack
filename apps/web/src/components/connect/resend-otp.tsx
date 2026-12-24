"use client";
import { useEffect, useRef, useState } from "react";
import { asConnectError, connectApi, type OtpPurpose } from "@/lib/connect-api";
import { formatCountdown, isSetupError } from "@/lib/connect-utils";

/**
 * Resend-code button with a 60s cooldown countdown.
 * Starts in cooldown because a code was just sent to reach this screen;
 * pass initialCooldown={0} when no code has been sent yet.
 */
export default function ResendOtp({
  email,
  purpose,
  initialCooldown = 60,
  onError,
  onSent,
}: {
  email: string;
  purpose: OtpPurpose;
  initialCooldown?: number;
  onError?: (message: string, setup: boolean) => void;
  onSent?: () => void;
}) {
  const [seconds, setSeconds] = useState(initialCooldown);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    timer.current = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [seconds > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  async function resend() {
    if (seconds > 0 || busy || !email) return;
    setBusy(true);
    try {
      await connectApi.resendOtp(email, purpose);
      setSeconds(60);
      onSent?.();
    } catch (e) {
      const err = asConnectError(e);
      if (err.retryAfterSeconds) setSeconds(err.retryAfterSeconds);
      onError?.(err.message, isSetupError(err.code));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={resend}
      disabled={seconds > 0 || busy || !email}
      className="btn-ghost text-sm disabled:opacity-60"
      aria-live="polite"
    >
      {busy
        ? "Sending…"
        : seconds > 0
          ? `Resend code in ${formatCountdown(seconds)}`
          : "Resend code"}
    </button>
  );
}
