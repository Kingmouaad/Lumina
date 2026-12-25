"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteStory, unpublishStory } from "@/actions/stories";
import { ConfirmButton } from "./confirm-button";

export function StoryActions({ id, title, published }: { id: string; title: string; published: boolean }) {
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();
  const action = "min-h-11 underline-offset-4 hover:text-link hover:underline";

  const unpublish = () =>
    startTransition(async () => {
      const result = await unpublishStory(id).catch(() => null);
      setError(result?.ok ? "" : (result?.error ?? "Could not unpublish. Try again."));
    });

  return (
    <div className="flex flex-wrap items-center gap-x-6 text-[15px] max-lg:ps-11">
      <Link href={`/write/${id}`} aria-label={`Edit ${title}`} className={`${action} inline-flex items-center`}>Edit</Link>
      {published && <button type="button" disabled={busy} onClick={unpublish} className={action}>{busy ? "Unpublishing…" : "Unpublish"}</button>}
      <ConfirmButton
        className={`${action} hover:text-bad`}
        title="Delete this story?"
        detail={`“${title}” goes away with its photos, likes and comments. You cannot get it back.`}
        action="Delete story"
        onConfirm={() => deleteStory(id)}
      >
        Delete
      </ConfirmButton>
      {error && <p role="alert" className="w-full text-bad">{error}</p>}
    </div>
  );
}
