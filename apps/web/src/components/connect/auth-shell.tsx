"use client";
import { Suspense } from "react";
import { SkeletonList } from "./states";

/** Card shell for auth screens; Suspense boundary covers useSearchParams. */
export default function AuthShell({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md">
      <p className="eyebrow">RAZY Connect</p>
      <h1 className="display mt-1 text-3xl font-semibold">{title}</h1>
      {sub ? <p className="muted mt-2 text-sm leading-6">{sub}</p> : null}
      <div className="card mt-6 p-5 sm:p-6">
        <Suspense fallback={<SkeletonList rows={2} />}>{children}</Suspense>
      </div>
    </div>
  );
}
