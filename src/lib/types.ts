import type { Topic } from "./topics";

export type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

export type Writer = { id: string; name: string; image: string | null };

/** A story in a list. */
export type StoryCard = {
  id: string;
  title: string;
  topic: Topic;
  excerpt: string;
  words: number;
  coverKey: string | null;
  coverAlt: string;
  publishedAt: Date;
  author: Writer;
};

export type CommentView = {
  id: string;
  body: string;
  createdAt: Date;
  author: Writer;
  likes: number;
  liked: boolean;
};
