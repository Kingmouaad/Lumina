import { supabase } from "../lib/supabase/supabase.client";
import type { Comment } from "./types";
import { mapSnakeToCamel } from "../lib/mapper";

export async function getCommentsByPostId(
  postId: string,
  currentUserId?: string
): Promise<Comment[]> {
  try {
    // 1. Fetch comments for this post (with fallback if join is unsupported)
    let commentsData: any[] = [];
    const { data, error: commentsError } = await supabase()
      .from("comments")
      .select("*, users(name, image)")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    if (commentsError) {
      console.warn("Fetching comments with join failed, falling back to direct select:", commentsError);
      const fallback = await supabase()
        .from("comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

      if (fallback.error) {
        console.error("Fallback comments query failed:", fallback.error);
        return [];
      }
      commentsData = fallback.data || [];
    } else {
      commentsData = data || [];
    }

    if (commentsData.length === 0) {
      return [];
    }

    // 2. Fetch all active likes for these comments
    const commentIds = commentsData.map((c: any) => c.id);
    const { data: likesData, error: likesError } = await supabase()
      .from("comment_likes")
      .select("comment_id, user_id, did_like")
      .in("comment_id", commentIds)
      .eq("did_like", true);

    if (likesError) {
      console.warn("Could not load comment likes:", likesError);
    }

    const likesByComment = new Map<string, { count: number; didLike: boolean }>();
    for (const id of commentIds) {
      likesByComment.set(id, { count: 0, didLike: false });
    }

    if (likesData) {
      for (const item of likesData) {
        const entry = likesByComment.get(item.comment_id) || { count: 0, didLike: false };
        entry.count += 1;
        if (currentUserId && item.user_id === currentUserId) {
          entry.didLike = true;
        }
        likesByComment.set(item.comment_id, entry);
      }
    }

    return commentsData.map((item: any) => {
      const stats = likesByComment.get(item.id) || { count: 0, didLike: false };
      return {
        ...mapSnakeToCamel(item),
        authorName: item.users?.name || "Anonymous Reader",
        author: item.users?.name || "Anonymous Reader",
        likesCount: stats.count,
        didLike: stats.didLike,
      } as Comment;
    });
  } catch (err) {
    console.error("Failed to load comments:", err);
    return [];
  }
}

export async function createComment(
  postId: string,
  userId: string,
  content: string,
  authorName?: string
): Promise<Comment> {
  const payload = {
    post_id: postId,
    user_id: userId,
    content: content.trim(),
  };

  // Try insert with join first, fallback to simple select
  let data: any = null;
  const insertWithJoin = await supabase()
    .from("comments")
    .insert([payload])
    .select("*, users(name, image)")
    .maybeSingle();

  if (insertWithJoin.error || !insertWithJoin.data) {
    console.warn(
      "Insert comment with join failed, trying direct select fallback:",
      insertWithJoin.error
    );
    const fallback = await supabase()
      .from("comments")
      .insert([payload])
      .select("*")
      .single();

    if (fallback.error) {
      console.error("Comment insertion failed:", fallback.error);
      throw fallback.error;
    }
    data = fallback.data;
  } else {
    data = insertWithJoin.data;
  }

  return {
    ...mapSnakeToCamel(data),
    authorName: data.users?.name || authorName || "You",
    author: data.users?.name || authorName || "You",
    likesCount: 0,
    didLike: false,
  } as Comment;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase()
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) throw error;
}

export async function toggleCommentLike(
  commentId: string,
  userId: string
): Promise<{ count: number; didLike: boolean }> {
  // Check if like record exists
  const { data: existing, error: checkError } = await supabase()
    .from("comment_likes")
    .select("user_id, comment_id, did_like")
    .eq("comment_id", commentId)
    .eq("user_id", userId)
    .maybeSingle();

  if (checkError) throw checkError;

  let newDidLike = true;

  if (existing) {
    newDidLike = !existing.did_like;
    const { error: updateError } = await supabase()
      .from("comment_likes")
      .update({
        did_like: newDidLike,
        updated_at: new Date().toISOString(),
      })
      .eq("comment_id", commentId)
      .eq("user_id", userId);

    if (updateError) throw updateError;
  } else {
    const { error: insertError } = await supabase()
      .from("comment_likes")
      .insert([
        {
          comment_id: commentId,
          user_id: userId,
          did_like: true,
        },
      ]);

    if (insertError) throw insertError;
    newDidLike = true;
  }

  // Fetch updated count
  const { data: countData, error: countError } = await supabase()
    .from("comment_likes")
    .select("user_id")
    .eq("comment_id", commentId)
    .eq("did_like", true);

  if (countError) {
    console.error("Error fetching comment likes count:", countError);
    return { count: newDidLike ? 1 : 0, didLike: newDidLike };
  }

  return {
    count: countData?.length || 0,
    didLike: newDidLike,
  };
}
