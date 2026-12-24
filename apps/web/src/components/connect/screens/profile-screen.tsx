"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthGuard from "../auth-guard";
import ConnectBadge from "../badge";
import ProfileCard, { Avatar } from "../profile-card";
import { ScreenTitle } from "../user-list";

export default function ProfileScreen() {
  const router = useRouter();
  return (
    <AuthGuard>
      {(user, logout) => (
        <div>
          <ScreenTitle eyebrow="RAZY Connect" title="Your profile" />
          {user.profile ? (
            <ProfileCard profile={user.profile} isSelf />
          ) : (
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <Avatar profile={{ displayName: user.name, username: "", avatarUrl: null }} />
                <div className="min-w-0">
                  <p className="display truncate text-lg font-semibold">{user.name}</p>
                  <p className="muted truncate text-sm">{user.email}</p>
                </div>
              </div>
              {!user.onboardingComplete ? (
                <>
                  <p className="muted mt-4 text-sm leading-6">
                    Finish setting up your profile — choose Developer or Client and pick a
                    username — so people can find and message you.
                  </p>
                  <p className="mt-4">
                    <Link href="/app/onboarding" className="btn-accent">
                      Finish setup
                    </Link>
                  </p>
                </>
              ) : null}
            </div>
          )}
          <div className="card mt-4 space-y-2 p-5 text-sm">
            <p>
              <span className="muted">Email:</span> <span className="break-all">{user.email}</span>
              {user.emailVerified ? " (verified)" : " (not verified)"}
            </p>
            {user.profile ? (
              <p className="flex items-center gap-2">
                <span className="muted">Role:</span> <ConnectBadge badge={user.profile.badge} />
                <span className="muted">@{user.profile.username}</span>
              </p>
            ) : null}
          </div>
          <nav aria-label="Your RAZY Connect" className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/app/saved" className="card p-4 font-semibold" style={{ color: "var(--ink)", textDecoration: "none" }}>
              Saved
            </Link>
            <Link href="/app/following" className="card p-4 font-semibold" style={{ color: "var(--ink)", textDecoration: "none" }}>
              Following
            </Link>
            <Link href="/app/chat" className="card p-4 font-semibold" style={{ color: "var(--ink)", textDecoration: "none" }}>
              Chat
            </Link>
            <Link href="/" className="card p-4 font-semibold" style={{ color: "var(--ink)", textDecoration: "none" }}>
              RAZY portfolio
            </Link>
          </nav>
          <button
            type="button"
            className="btn-outline mt-6 w-full cursor-pointer"
            onClick={() => {
              logout();
              router.replace("/app");
            }}
          >
            Log out
          </button>
        </div>
      )}
    </AuthGuard>
  );
}
