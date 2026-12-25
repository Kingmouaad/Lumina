"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { addComment, deleteComment } from "@/actions/stories";
import { formatDate } from "@/lib/format";
import { MAX_COMMENT } from "@/lib/limits";
import type { CommentView } from "@/lib/types";
import { Avatar } from "./avatar";
import { ConfirmButton } from "./confirm-button";
import { LikeButton } from "./like-button";

export function Comments({ postId, comments, user }: { postId: string; comments: CommentView[]; user: { id: string } | null }) {
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();
  const returnTo = `/post/${postId}`;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = String(new FormData(event.currentTarget).get("body"));
    setError("");
    startTransition(async () => {
      const result = await addComment({ postId, body }).catch(() => null);
      if (result?.ok) form.current?.reset();
      else setError(result?.error ?? "Could not post your comment. Your text is still here, so try again.");
    });
  }

  return (
    <section aria-labelledby="comments" className="mt-20">
      <h2 id="comments" className="title text-[56px]">Comments</h2>
      {user ? (
        <form ref={form} onSubmit={submit} className="mt-5">
          <label htmlFor="comment" className="label">Your comment</label>
          <textarea id="comment" name="body" dir="auto" required maxLength={MAX_COMMENT} rows={3} className="input" />
          {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
          <button disabled={busy} className="btn btn-main mt-3">{busy ? "Posting…" : "Post comment"}</button>
        </form>
      ) : (
        <p className="mt-3 text-[17px]"><Link href={`/sign-in?next=${returnTo}`} className="link">Sign in</Link> to leave a comment.</p>
      )}
      {comments.length === 0 ? (
        <p className="mt-8 text-[17px] text-soft">No comments yet.</p>
      ) : (
        <ol className="mt-10 grid gap-9">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-4">
              <Avatar name={comment.author.name} image={comment.author.image} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <Link href={`/writer/${comment.author.id}`} dir="auto" className="font-medium hover:underline">{comment.author.name}</Link>
                  <span className="text-sm text-soft">{formatDate(comment.createdAt)}</span>
                </p>
                <p dir="auto" className="mt-1 whitespace-pre-line font-read text-[18px] font-normal leading-relaxed">{comment.body}</p>
                <div className="flex flex-wrap items-center gap-x-6">
                  <LikeButton kind="comment" id={comment.id} liked={comment.liked} count={comment.likes} signedIn={user !== null} returnTo={returnTo} />
                  {user?.id === comment.author.id && (
                    <ConfirmButton
                      className="min-h-11 text-[15px] underline underline-offset-4 hover:text-bad"
                      title="Delete this comment?"
                      detail="You cannot get it back."
                      action="Delete comment"
                      onConfirm={() => deleteComment(comment.id)}
                    >
                      Delete
                    </ConfirmButton>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
