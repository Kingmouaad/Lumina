"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Avatar } from "./avatar";

/** The browser's own popover: it closes on Escape and on a click outside. */
export function AccountMenu({ name, email, image }: { name: string; email: string; image: string | null }) {
  const menu = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    const { error } = await authClient.signOut();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load drops everything the last user left in memory
    if (!error) window.location.assign("/");
    else setFailed(true);
  }

  const item = "flex min-h-11 w-full items-center px-4 text-start hover:bg-wash";
  return (
    <>
      <button type="button" popoverTarget="account" aria-label="Your account" className="rounded-full">
        <Avatar name={name} image={image} />
      </button>
      <div
        ref={menu}
        id="account"
        popover="auto"
        onClick={(event) => (event.target as HTMLElement).closest("a") && menu.current?.hidePopover()}
        className="absolute inset-auto right-5 top-[68px] m-0 w-64 border border-line bg-white py-2 text-ink shadow-[0_16px_40px_rgb(20_24_61/0.18)] md:right-10"
      >
        <p className="mb-2 border-b border-line px-4 pb-3 pt-1">
          <span dir="auto" className="block truncate font-medium">{name}</span>
          <span className="block truncate text-sm text-soft">{email}</span>
        </p>
        <Link href="/dashboard" className={item}>Your stories</Link>
        <Link href="/profile" className={item}>Your profile</Link>
        <button type="button" onClick={signOut} className={item}>Sign out</button>
        {failed && <p role="alert" className="px-4 py-2 text-sm text-bad">Could not sign out. Try again.</p>}
      </div>
    </>
  );
}
