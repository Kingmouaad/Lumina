import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { countWords, photoKeysIn, plainText } from "@/lib/markup";
import type { StoryInput } from "@/lib/schemas";
import type { Topic } from "@/lib/topics";
import type { StoryCard } from "@/lib/types";
import { db } from "./db";
import { removeFiles } from "./photos";

const PAGE = 10;
const writer = { select: { id: true, name: true, image: true } } as const;
const cardFields = {
  id: true, title: true, topic: true, body: true, coverKey: true, coverAlt: true, publishedAt: true, author: writer,
} satisfies Prisma.PostSelect;
type CardRow = Prisma.PostGetPayload<{ select: typeof cardFields }>;

function toCard({ body, publishedAt, ...post }: CardRow): StoryCard {
  const text = plainText(body);
  return { ...post, publishedAt: publishedAt!, excerpt: text.slice(0, 320), words: countWords(text) };
}

const newestFirst = [{ publishedAt: "desc" }, { id: "desc" }] satisfies Prisma.PostOrderByWithRelationInput[];

/** Published stories only. `q` looks in titles, text and writers' names. */
export async function listStories(
  { topic, authorId, q, not }: { topic?: Topic; authorId?: string; q?: string; not?: string },
  { page = 1, size = PAGE } = {},
) {
  // % and _ mean "anything" to the database, so a search for "100%" has to escape them.
  const contains = q && ({ contains: q.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } as const);
  const where: Prisma.PostWhereInput = {
    publishedAt: { not: null },
    topic,
    authorId,
    id: not && { not },
    OR: contains ? [{ title: contains }, { body: contains }, { author: { name: contains } }] : undefined,
  };
  const [rows, total] = await Promise.all([
    db.post.findMany({ where, select: cardFields, orderBy: newestFirst, take: size, skip: (page - 1) * size }),
    db.post.count({ where }),
  ]);
  return { stories: rows.map(toCard), total, pages: Math.ceil(total / size) };
}

/** A draft is found only by its author. */
export async function getStory(id: string, viewerId: string | undefined) {
  const post = await db.post.findFirst({
    where: { id, OR: [{ publishedAt: { not: null } }, ...(viewerId ? [{ authorId: viewerId }] : [])] },
    include: {
      author: { select: { id: true, name: true, image: true, bio: true } },
      photos: { select: { key: true, width: true, height: true } },
      _count: { select: { likes: true } },
      likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
    },
  });
  if (!post) return null;
  const { _count, likes, ...story } = post;
  return { ...story, words: countWords(plainText(post.body)), likeCount: _count.likes, liked: likes.length > 0 };
}
export type Story = NonNullable<Awaited<ReturnType<typeof getStory>>>;

export const getOwnStory = (userId: string, id: string) =>
  db.post.findFirst({ where: { id, authorId: userId }, include: { photos: { select: { key: true, width: true, height: true } } } });

export const listOwnStories = (userId: string) =>
  db.post.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, title: true, topic: true, publishedAt: true, updatedAt: true, views: true,
      _count: { select: { likes: true, comments: true } },
    },
  });

/** A problem the writer can fix, with a message that is safe to show. */
export class StoryError extends Error {}

/**
 * Creates or changes a story. Every query names the author, so nobody can reach another writer's story.
 * With `publish` the story goes online, or is updated if it is online already.
 */
export async function saveStory(userId: string, id: string | null, story: StoryInput, publish: boolean) {
  const keys = [...new Set([...photoKeysIn(story.body), ...(story.coverKey ? [story.coverKey] : [])])];

  const saved = await db.$transaction(async (tx) => {
    let postId = id;
    if (postId) {
      const post = await tx.post.findFirst({ where: { id: postId, authorId: userId }, select: { publishedAt: true } });
      if (!post) throw new StoryError("That story is no longer here");
      if (post.publishedAt && !publish) throw new StoryError("This story was published somewhere else. Reload the page.");
      await tx.post.update({
        where: { id: postId, authorId: userId },
        data: { ...story, publishedAt: publish ? (post.publishedAt ?? new Date()) : null },
      });
    } else {
      const post = await tx.post.create({ data: { ...story, authorId: userId, publishedAt: publish ? new Date() : null } });
      postId = post.id;
    }
    // A story can use photos its writer uploaded and no other story uses.
    const { count } = await tx.photo.updateMany({
      where: { key: { in: keys }, ownerId: userId, OR: [{ postId: null }, { postId }] },
      data: { postId },
    });
    if (count !== keys.length) throw new StoryError("One of the photos is not from this story. Upload it again.");
    return postId;
  });

  if (publish) await clearUnusedPhotos(userId, saved, keys);
  return saved;
}

/** Only when publishing. An autosave may run between a cut and a paste, and must not lose the photo. */
async function clearUnusedPhotos(ownerId: string, postId: string, keep: string[]) {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const where: Prisma.PhotoWhereInput = {
    ownerId,
    key: { notIn: keep },
    OR: [{ postId }, { postId: null, createdAt: { lt: yesterday } }],
  };
  const unused = await db.photo.findMany({ where, select: { key: true } });
  await db.photo.deleteMany({ where: { key: { in: unused.map((photo) => photo.key) } } });
  await removeFiles(unused.map((photo) => photo.key));
}

export async function unpublishStory(userId: string, id: string) {
  const { count } = await db.post.updateMany({ where: { id, authorId: userId }, data: { publishedAt: null } });
  return count > 0;
}

export async function deleteStory(userId: string, id: string) {
  const photos = await db.photo.findMany({ where: { postId: id, ownerId: userId }, select: { key: true } });
  const { count } = await db.post.deleteMany({ where: { id, authorId: userId } });
  if (count > 0) await removeFiles(photos.map((photo) => photo.key));
  return count > 0;
}

/** Sets the like instead of flipping it, so a double click cannot undo itself. */
export async function likeStory(userId: string, postId: string, liked: boolean) {
  if (!liked) return void (await db.postLike.deleteMany({ where: { userId, postId } }));
  const post = await db.post.findFirst({ where: { id: postId, publishedAt: { not: null } }, select: { id: true } });
  if (post) await db.postLike.createMany({ data: [{ userId, postId }], skipDuplicates: true });
}

/** Raw SQL, because an ordinary update would also change updatedAt. */
export const countView = (id: string) =>
  db.$executeRaw`UPDATE "Post" SET views = views + 1 WHERE id = ${id}::uuid AND "publishedAt" IS NOT NULL`;
