"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { z } from "zod";
import { commentSchema, draftSchema, firstError, idSchema, publishSchema, type StoryInput } from "@/lib/schemas";
import type { Result } from "@/lib/types";
import * as comments from "@/server/comments";
import { PhotoError, saveStoryPhoto } from "@/server/photos";
import * as posts from "@/server/posts";
import { allow, TOO_FAST } from "@/server/rate-limit";
import { getUser, requireUser } from "@/server/session";

const done: Result = { ok: true, data: null };
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const GONE = "That story is no longer here";

export async function saveStory(id: string | null, input: StoryInput, publish: boolean): Promise<Result<string>> {
  const user = await requireUser();
  const storyId = idSchema.nullable().safeParse(id);
  if (!storyId.success) return fail(GONE);
  const story = (publish === true ? publishSchema : draftSchema).safeParse(input);
  if (!story.success) return fail(firstError(story.error));
  if (!(await allow("save", user.id)) || (!id && !(await allow("newStory", user.id)))) return fail(TOO_FAST);
  try {
    return { ok: true, data: await posts.saveStory(user.id, storyId.data, story.data, publish === true) };
  } catch (error) {
    if (error instanceof posts.StoryError) return fail(error.message);
    throw error;
  }
}

export async function uploadPhoto(form: FormData): Promise<Result<{ key: string; width: number; height: number }>> {
  const user = await requireUser();
  const file = form.get("photo");
  if (!(file instanceof File)) return fail("Choose a photo");
  if (!(await allow("photo", user.id))) return fail(TOO_FAST);
  try {
    return { ok: true, data: await saveStoryPhoto(user.id, file) };
  } catch (error) {
    if (error instanceof PhotoError) return fail(error.message);
    throw error;
  }
}

export async function unpublishStory(id: string): Promise<Result> {
  const user = await requireUser();
  const storyId = idSchema.safeParse(id);
  if (!storyId.success || !(await posts.unpublishStory(user.id, storyId.data))) return fail(GONE);
  refresh();
  return done;
}

export async function deleteStory(id: string): Promise<Result> {
  const user = await requireUser();
  const storyId = idSchema.safeParse(id);
  if (!storyId.success || !(await posts.deleteStory(user.id, storyId.data))) return fail(GONE);
  refresh();
  return done;
}

const likeSchema = z.object({ kind: z.enum(["story", "comment"]), id: idSchema, liked: z.boolean() });

export async function setLike(input: z.input<typeof likeSchema>): Promise<Result> {
  const user = await requireUser();
  const like = likeSchema.safeParse(input);
  if (!like.success) return fail(GONE);
  if (!(await allow("like", user.id))) return fail(TOO_FAST);
  const { kind, id, liked } = like.data;
  await (kind === "story" ? posts.likeStory(user.id, id, liked) : comments.likeComment(user.id, id, liked));
  return done;
}

export async function addComment(input: { postId: string; body: string }): Promise<Result> {
  const user = await requireUser();
  const comment = commentSchema.safeParse(input);
  if (!comment.success) return fail(firstError(comment.error));
  if (!(await allow("comment", user.id))) return fail(TOO_FAST);
  if (!(await comments.addComment(user.id, comment.data))) return fail(GONE);
  refresh();
  return done;
}

export async function deleteComment(id: string): Promise<Result> {
  const user = await requireUser();
  const commentId = idSchema.safeParse(id);
  if (!commentId.success || !(await comments.deleteComment(user.id, commentId.data))) {
    return fail("That comment is no longer here");
  }
  refresh();
  return done;
}

/** One view per story, per address, per hour. Open to everyone, so it says nothing back. */
export async function countView(id: string) {
  const storyId = idSchema.safeParse(id);
  if (!storyId.success) return;
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const story = await posts.getOwnStory((await getUser())?.id ?? "", storyId.data);
  if (!story && (await allow("view", `${storyId.data}:${address}`))) await posts.countView(storyId.data);
}
