"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { setLike } from "@/actions/stories";
import { plural } from "@/lib/format";

type Props = { kind: "story" | "comment"; id: string; liked: boolean; count: number; signedIn: boolean; returnTo: string };

export function LikeButton({ kind, id, liked, count, signedIn, returnTo }: Props) {
  // What the server last agreed to, and what to show while it answers.
  const [saved, setSaved] = useState({ liked, count });
  const [shown, show] = useOptimistic(saved);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  const className = "inline-flex min-h-11 items-center gap-2 text-[15px] font-medium hover:underline";
  const label = (
    <>
      {/* A small sun: an outline, or full once you like it. */}
      <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4.6" fill={shown.liked ? "var(--light)" : "none"} />
        <path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7" />
      </svg>
      {shown.count > 0 ? plural(shown.count, "like") : "Like"}
    </>
  );
  if (!signedIn) return <Link href={`/sign-in?next=${returnTo}`} className={className}>{label}</Link>;

  function toggle() {
    const next = { liked: !shown.liked, count: shown.count + (shown.liked ? -1 : 1) };
    setError("");
    startTransition(async () => {
      show(next);
      const result = await setLike({ kind, id, liked: next.liked }).catch(() => null);
      if (result?.ok) setSaved(next);
      else setError(result?.error ?? "Could not save your like.");
    });
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-3">
      <button type="button" aria-pressed={shown.liked} disabled={busy} onClick={toggle} className={`${className} disabled:cursor-default`}>{label}</button>
      {error && <span role="alert" className="text-sm text-bad">{error}</span>}
    </span>
  );
}
