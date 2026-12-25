import { z } from "zod";
import {
  MAX_ALT, MAX_BIO, MAX_BODY, MAX_CAPTION, MAX_COMMENT, MAX_NAME, MAX_PHOTOS, MAX_SEARCH, MAX_TITLE,
} from "./limits.ts";
import { PHOTO_KEY, photoKeysIn, plainText } from "./markup.ts";
import { TOPICS } from "./topics.ts";

const text = (what: string, max: number) =>
  z.string().trim().max(max, `${what} can have at most ${max.toLocaleString("en")} characters`);

/** `guid`, not `uuid`: the ids of the first stories do not follow the newer rules for a UUID. */
export const idSchema = z.guid();
export const nameSchema = text("Your name", MAX_NAME).min(1, "Enter your name");
export const profileSchema = z.object({ name: nameSchema, bio: text("Your bio", MAX_BIO) });
export const commentSchema = z.object({
  postId: idSchema,
  body: text("A comment", MAX_COMMENT).min(1, "Write a comment first"),
});
export const searchSchema = z.string().trim().max(MAX_SEARCH);

/** A draft may be unfinished, but it still has limits. */
export const draftSchema = z.object({
  title: text("The title", MAX_TITLE).transform((title) => title.replace(/\s+/g, " ")),
  body: text("The story", MAX_BODY).refine((body) => photoKeysIn(body).length <= MAX_PHOTOS, `Use up to ${MAX_PHOTOS} photos`),
  topic: z.enum(TOPICS.map((topic) => topic.slug), "Choose a topic"),
  coverKey: z.string().regex(PHOTO_KEY, "Add the cover photo again").nullable(),
  coverAlt: text("The photo description", MAX_ALT),
  coverCaption: text("The caption", MAX_CAPTION),
});
export type StoryInput = z.input<typeof draftSchema>;

/** What a story needs before anyone else can read it. */
export const publishSchema = draftSchema
  .refine((story) => story.title !== "", "Add a title before you publish")
  .refine((story) => plainText(story.body) !== "", "Write something before you publish");

export const firstError = (error: z.ZodError) => error.issues[0]?.message ?? "Check what you entered";
