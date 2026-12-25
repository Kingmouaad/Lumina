import "server-only";
import type { CommentView } from "@/lib/types";
import { db } from "./db";

// ponytail: all comments of a story at once, up to 200. Add paging when a story gets near that.
export async function listComments(postId: string, viewerId: string | undefined): Promise<CommentView[]> {
  const rows = await db.comment.findMany({
    where: { postId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 200,
    select: {
      id: true, body: true, createdAt: true,
      author: { select: { id: true, name: true, image: true } },
      _count: { select: { likes: true } },
      likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
    },
  });
  return rows.map(({ _count, likes, ...comment }) => ({ ...comment, likes: _count.likes, liked: likes.length > 0 }));
}

/** False when the story is gone or is a draft. */
export async function addComment(authorId: string, { postId, body }: { postId: string; body: string }) {
  const post = await db.post.findFirst({ where: { id: postId, publishedAt: { not: null } }, select: { id: true } });
  if (post) await db.comment.create({ data: { postId, authorId, body } });
  return post !== null;
}

export async function deleteComment(userId: string, id: string) {
  const { count } = await db.comment.deleteMany({ where: { id, authorId: userId } });
  return count > 0;
}

export async function likeComment(userId: string, commentId: string, liked: boolean) {
  if (!liked) return void (await db.commentLike.deleteMany({ where: { userId, commentId } }));
  const comment = await db.comment.findUnique({ where: { id: commentId }, select: { id: true } });
  if (comment) await db.commentLike.createMany({ data: [{ userId, commentId }], skipDuplicates: true });
}
