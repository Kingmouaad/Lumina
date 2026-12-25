"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { MAX_NAME, MIN_PASSWORD } from "@/lib/limits";

/** Only an address inside this site. Without this check a link could send people to a copy of it. */
function safeNext(next: string | undefined) {
  const url = new URL(next ?? "/", window.location.origin);
  return url.origin === window.location.origin ? url.pathname : "/";
}

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next?: string }) {
  const signingUp = mode === "sign-up";
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setError("");
    startTransition(async () => {
      try {
        const { error } = signingUp
          ? await authClient.signUp.email({ name, email, password })
          : await authClient.signIn.email({ email, password });
        // A full load, so the header and the page both know who you are.
        if (!error) return window.location.assign(safeNext(next));
        setError(error.status === 429 ? "Too many tries. Wait a few minutes, then try again." : (error.message ?? "Something went wrong. Try again."));
      } catch {
        setError("Could not reach Lumina. Check your connection.");
      }
    });
  }

  const other = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    // method="post" matters only before the script loads: it keeps the password out of the address.
    <form method="post" onSubmit={submit} className="w-full max-w-md">
      <h1 className="title mb-8 text-[52px] md:text-[72px]">{signingUp ? "Join Lumina" : "Sign in"}</h1>
      {signingUp && (
        <div className="mb-5">
          <label htmlFor="name" className="label">Name</label>
          <input id="name" name="name" dir="auto" required maxLength={MAX_NAME} autoComplete="name" aria-describedby="name-hint" className="input" />
          <p id="name-hint" className="hint">Readers see this next to your stories.</p>
        </div>
      )}
      <div className="mb-5">
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div className="mb-6">
        <label htmlFor="password" className="label">Password</label>
        <input
          id="password" name="password" type="password" required className="input"
          minLength={signingUp ? MIN_PASSWORD : undefined}
          autoComplete={signingUp ? "new-password" : "current-password"}
          aria-describedby={signingUp ? "password-hint" : undefined}
        />
        {signingUp && <p id="password-hint" className="hint">At least {MIN_PASSWORD} characters. Lumina sends no email, so a lost password cannot be reset.</p>}
      </div>
      {error && <p role="alert" className="mb-5 text-bad">{error}</p>}
      <button disabled={busy} className="btn btn-main w-full">{busy ? "One moment…" : signingUp ? "Create account" : "Sign in"}</button>
      <p className="mt-6">
        {signingUp ? "Already have an account? " : "New here? "}
        <Link href={`${signingUp ? "/sign-in" : "/sign-up"}${other}`} className="link">{signingUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
