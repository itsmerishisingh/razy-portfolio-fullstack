"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { asConnectError, connectApi, setToken, type ConnectUser } from "@/lib/connect-api";
import {
  applySuggestion,
  isSetupError,
  isValidUsername,
  normalizeUsername,
  usernameError,
  type ConnectRole,
} from "@/lib/connect-utils";
import AuthGuard from "../auth-guard";
import ConnectBadge from "../badge";
import { ErrorNotice, SetupState } from "../states";
import { ScreenTitle } from "../user-list";

type UsernameState =
  | { kind: "idle" }
  | { kind: "invalid"; message: string }
  | { kind: "checking" }
  | { kind: "available" }
  | { kind: "taken"; suggestions: string[] }
  | { kind: "unknown" };

export default function OnboardingScreen() {
  return <AuthGuard>{(user) => <OnboardingForm user={user} />}</AuthGuard>;
}

function OnboardingForm({ user }: { user: ConnectUser }) {
  const router = useRouter();
  const [role, setRole] = useState<ConnectRole | null>(null);
  const [displayName, setDisplayName] = useState(user.name || "");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [uState, setUState] = useState<UsernameState>({ kind: "idle" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const seq = useRef(0);

  // Debounced live username availability check.
  useEffect(() => {
    const u = normalizeUsername(username);
    if (!u) {
      setUState({ kind: "idle" });
      return;
    }
    const invalid = usernameError(u);
    if (invalid) {
      setUState({ kind: "invalid", message: invalid });
      return;
    }
    setUState({ kind: "checking" });
    const mine = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const r = await connectApi.usernameAvailable(u);
        if (seq.current !== mine) return;
        setUState(
          r.available
            ? { kind: "available" }
            : { kind: "taken", suggestions: r.suggestions ?? [] },
        );
      } catch {
        if (seq.current === mine) setUState({ kind: "unknown" });
      }
    }, 450);
    return () => clearTimeout(t);
  }, [username]);

  if (user.onboardingComplete) {
    return (
      <div>
        <ScreenTitle eyebrow="RAZY Connect" title="You're all set" />
        <div className="card p-5">
          <p className="muted text-sm leading-6">
            Your profile is already set up{user.profile ? ` as @${user.profile.username}` : ""}.
          </p>
          <p className="mt-4">
            <Link href="/app/profile" className="btn-accent">
              View profile
            </Link>
          </p>
        </div>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!role) {
      setError("Choose Developer or Client to continue.");
      return;
    }
    if (!isValidUsername(username)) {
      setError(usernameError(username) || "Choose a valid username.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await connectApi.onboarding({
        role,
        username: normalizeUsername(username),
        displayName: displayName.trim(),
        ...(bio.trim() ? { bio: bio.trim() } : {}),
      });
      if (res?.token) setToken(res.token);
      router.replace("/app");
    } catch (err) {
      const apiErr = asConnectError(err);
      if (apiErr.status === 409 || apiErr.code === "username_taken") {
        setUState({ kind: "taken", suggestions: apiErr.suggestions });
        setError(apiErr.message || "That username is taken — try a suggestion below.");
      } else if (isSetupError(apiErr.code)) {
        setSetup(true);
      } else {
        setError(apiErr.message);
      }
      setBusy(false);
    }
  }

  if (setup) return <SetupState onRetry={() => setSetup(false)} />;

  const roleCard = (value: ConnectRole, title: string, body: string) => {
    const selected = role === value;
    return (
      <button
        type="button"
        onClick={() => setRole(value)}
        aria-pressed={selected}
        className="card cursor-pointer p-5 text-left"
        style={
          selected
            ? { borderColor: "var(--accent)", borderWidth: 2, background: "var(--surface)" }
            : undefined
        }
      >
        <span className="flex items-center justify-between gap-2">
          <span className="display text-xl font-semibold">{title}</span>
          <ConnectBadge badge={value} />
        </span>
        <span className="muted mt-2 block text-sm leading-6">{body}</span>
        <span
          className="mt-3 block text-sm font-semibold"
          style={{ color: selected ? "var(--accent)" : "var(--muted)" }}
        >
          {selected ? "Selected" : "Tap to choose"}
        </span>
      </button>
    );
  };

  return (
    <div>
      <ScreenTitle
        eyebrow="RAZY Connect"
        title="Set up your profile"
        sub="Choose how you will use RAZY Connect and pick your username."
      />
      <form onSubmit={onSubmit} className="space-y-5">
        {error ? <ErrorNotice message={error} /> : null}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">I am a…</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {roleCard("developer", "Developer", "I build websites and apps. Clients can find and message me.")}
            {roleCard("client", "Client", "I want something built. I can find and message developers.")}
          </div>
        </fieldset>
        <label className="field">
          Display name
          <input
            className="input"
            required
            minLength={2}
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
          />
        </label>
        <div>
          <label className="field">
            Username
            <input
              className="input"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. rishi"
              aria-describedby="username-status"
            />
          </label>
          <div id="username-status" aria-live="polite" className="mt-2 text-sm">
            {uState.kind === "checking" ? <span className="muted">Checking availability…</span> : null}
            {uState.kind === "available" ? (
              <span style={{ color: "#15803d", fontWeight: 600 }}>
                @{normalizeUsername(username)} is available
              </span>
            ) : null}
            {uState.kind === "invalid" ? (
              <span style={{ color: "var(--accent)" }}>{uState.message}</span>
            ) : null}
            {uState.kind === "unknown" ? (
              <span className="muted">Could not check right now — we will confirm when you save.</span>
            ) : null}
            {uState.kind === "taken" ? (
              <div>
                <span style={{ color: "#b91c1c", fontWeight: 600 }}>
                  @{normalizeUsername(username)} is not available
                </span>
                {uState.suggestions.length > 0 ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="muted">Try:</span>
                    {uState.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="chip cursor-pointer"
                        onClick={() => setUsername(applySuggestion(username, s))}
                      >
                        @{s}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
        <label className="field">
          Bio <span className="muted font-normal">(optional)</span>
          <textarea
            className="input"
            rows={3}
            maxLength={280}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="One line about you or what you want to build"
          />
        </label>
        <button type="submit" className="btn-accent w-full cursor-pointer" disabled={busy}>
          {busy ? "Saving…" : "Finish setup"}
        </button>
      </form>
    </div>
  );
}
