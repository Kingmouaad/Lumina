import { useState, useEffect, useRef } from "react";
import { useParams, useRouteLoaderData, Link, useNavigate } from "react-router";
import type { Post, Comment } from "../data/types";
import type { User } from "@supabase/supabase-js";
import { Card } from "../components/ui/Card";
import { CommentItem } from "../components/post/CommentItem";
import { incrementPostViews, getPostLikes, togglePostLike } from "../data/posts";
import {
  getCommentsByPostId,
  createComment,
  deleteComment,
  toggleCommentLike,
} from "../data/comments";
import { getUser } from "../data/auth";
import { Heart, Eye, MessageSquare, Send, AlertCircle } from "lucide-react";

const PostPage = () => {
  const { postname } = useParams();
  const navigate = useNavigate();

  // Access all posts and the current user from the root route's loader
  const rootData = useRouteLoaderData("root") as {
    posts?: Post[];
    user?: User | null;
  } | undefined;

  const posts = rootData?.posts || [];
  const initialUser = rootData?.user || null;

  // Local state for user, views, and likes
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const post = posts.find((p) => p.id === postname);

  const [views, setViews] = useState<number>(post?.views || 0);
  const [likesCount, setLikesCount] = useState<number>(0);
  const [didLike, setDidLike] = useState<boolean>(false);
  const [isLikingPost, setIsLikingPost] = useState<boolean>(false);

  // Comments state
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState<string>("");
  const [isSubmittingComment, setIsSubmittingComment] = useState<boolean>(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentLikeLoading, setCommentLikeLoading] = useState<{ [id: string]: boolean }>({});

  const viewIncrementedRef = useRef<boolean>(false);

  // Sync user from auth if loader was initial
  useEffect(() => {
    getUser().then((u) => {
      if (u) setCurrentUser(u);
    });
  }, []);

  // 1. Increment views on post view & fetch likes/comments
  useEffect(() => {
    if (!post?.id) return;
    const activeUserId = currentUser?.id || initialUser?.id;

    // Increment post views once per view session
    if (!viewIncrementedRef.current) {
      viewIncrementedRef.current = true;
      incrementPostViews(post.id)
        .then((updatedViews) => {
          if (updatedViews) {
            setViews(updatedViews);
            post.views = updatedViews;
          }
        })
        .catch((err) => console.error("Could not increment views:", err));
    }

    // Load post like status
    getPostLikes(post.id, activeUserId)
      .then((status) => {
        setLikesCount(status.count);
        setDidLike(status.didLike);
      })
      .catch((err) => console.error("Could not load post likes:", err));

    // Load post comments
    getCommentsByPostId(post.id, activeUserId)
      .then((loadedComments) => {
        setComments(loadedComments);
      })
      .catch((err) => console.error("Could not load comments:", err));
  }, [post?.id, currentUser?.id, initialUser?.id]);

  if (!post) {
    return (
      <div className="py-20 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-3">
          Post not found
        </h1>
        <p className="text-gray-500 mb-8">
          The article you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          ← Back to home
        </Link>
      </div>
    );
  }

  // Filter related posts — same category, exclude current, max 3
  const categoryId = (post as any).categoryId;
  const relatedPosts = posts
    .filter((p: any) => p.categoryId === categoryId && p.id !== post.id)
    .slice(0, 3);

  // Resolve author name
  const activeUser = currentUser || initialUser;

  // Resolve author name
  const resolveAuthorName = () => {
    if (activeUser && post.userId === activeUser.id) {
      return activeUser.user_metadata?.name || activeUser.email?.split("@")[0] || "You";
    }
    return post.author || "Lumina Writer";
  };

  const authorName = resolveAuthorName();
  const authorInitials = authorName.substring(0, 2).toUpperCase();

  // Handle post like toggle
  const handleTogglePostLike = async () => {
    if (!activeUser) {
      navigate("/auth/Login");
      return;
    }
    if (isLikingPost) return;

    // Optimistic UI update
    const previousDidLike = didLike;
    const previousCount = likesCount;
    const nextDidLike = !didLike;
    const nextCount = nextDidLike ? likesCount + 1 : Math.max(0, likesCount - 1);

    setDidLike(nextDidLike);
    setLikesCount(nextCount);
    setIsLikingPost(true);

    try {
      const result = await togglePostLike(post.id, activeUser.id);
      setDidLike(result.didLike);
      setLikesCount(result.count);
    } catch (err) {
      console.error("Failed to toggle post like:", err);
      // Rollback on error
      setDidLike(previousDidLike);
      setLikesCount(previousCount);
    } finally {
      setIsLikingPost(false);
    }
  };

  // Handle comment submit
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);

    if (!activeUser) {
      navigate("/auth/Login");
      return;
    }
    if (!commentInput.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      const currentUserName =
        activeUser.user_metadata?.name || activeUser.email?.split("@")[0] || "You";
      const newComment = await createComment(
        post.id,
        activeUser.id,
        commentInput,
        currentUserName
      );
      setComments((prev) => [...prev, newComment]);
      setCommentInput("");
    } catch (err: any) {
      console.error("Failed to post comment:", err);
      setCommentError(err?.message || "Failed to submit comment. Please try again.");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Handle comment like toggle
  const handleToggleCommentLike = async (commentId: string) => {
    if (!activeUser) {
      navigate("/auth/Login");
      return;
    }
    if (commentLikeLoading[commentId]) return;

    setCommentLikeLoading((prev) => ({ ...prev, [commentId]: true }));

    // Optimistic update
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const nextDidLike = !c.didLike;
          return {
            ...c,
            didLike: nextDidLike,
            likesCount: nextDidLike ? (c.likesCount || 0) + 1 : Math.max(0, (c.likesCount || 0) - 1),
          };
        }
        return c;
      })
    );

    try {
      const result = await toggleCommentLike(commentId, activeUser.id);
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              didLike: result.didLike,
              likesCount: result.count,
            };
          }
          return c;
        })
      );
    } catch (err) {
      console.error("Failed to toggle comment like:", err);
    } finally {
      setCommentLikeLoading((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  // Handle comment delete
  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  return (
    <div className="py-10 space-y-20">
      {/* ═══════════════════════════════════════
          Section 1 — Post Details & Comments
          ═══════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto">
        {/* ── Post info div ── */}
        <div>
          {/* Category badge */}
          <div className="mb-5">
            <span className="inline-block bg-[#f8e5c1] text-[#a96e28] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
              {post.category || "Article"}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-[3rem] font-serif font-bold text-gray-900 leading-[1.1] mb-4">
            {post.title}
          </h1>

          {/* Subtitle / excerpt */}
          <p className="text-gray-500 text-lg md:text-xl italic font-serif mb-8 leading-relaxed line-clamp-2">
            {post.content?.substring(0, 120)}...
          </p>

          {/* Author bar */}
          <div className="flex items-center justify-between border-y border-gray-200 py-4 mb-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#825bc5] flex items-center justify-center text-white text-sm font-bold tracking-wider">
                {authorInitials}
              </div>
              <div>
                <p className="text-[14px] font-bold text-gray-900">
                  {authorName}
                </p>
                <p className="text-[13px] text-gray-500">
                  {new Date(post.createdAt || Date.now()).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" }
                  )}{" "}
                  ·{" "}
                  {Math.max(
                    1,
                    Math.ceil((post.content?.length || 1000) / 1000)
                  )}{" "}
                  min read
                </p>
              </div>
            </div>

            {/* Post Interaction Bar (Likes & Comments Jump) */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleTogglePostLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200 cursor-pointer ${
                  didLike
                    ? "bg-rose-50 border-rose-200 text-rose-600 shadow-sm"
                    : "bg-white border-gray-200 text-gray-700 hover:border-rose-200 hover:text-rose-600"
                }`}
                title={activeUser ? (didLike ? "Unlike this post" : "Like this post") : "Log in to like"}
              >
                <Heart
                  className={`w-4 h-4 transition-transform duration-200 ${
                    didLike ? "fill-rose-500 text-rose-500 scale-110" : "text-gray-500"
                  }`}
                />
                <span>{likesCount}</span>
              </button>

              <a
                href="#comments-section"
                className="flex items-center gap-1.5 px-3 py-2 text-gray-500 hover:text-gray-900 text-sm font-medium transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{comments.length}</span>
              </a>
            </div>
          </div>

          {/* Featured image — BIG */}
          <div className="rounded-2xl overflow-hidden bg-gray-100 mb-12 aspect-[16/9]">
            {post.image ? (
              <img
                src={post.image}
                alt={post.title}
                onError={(e) => {
                  e.currentTarget.src = "/images/ramadan_fasting_iftar.jpg";
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                <svg
                  className="w-12 h-12 mb-2 opacity-50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-sm font-medium">No cover image</span>
              </div>
            )}
          </div>

          {/* Article content */}
          <article className="max-w-none text-gray-800 leading-[1.9] text-[17px] mb-12 whitespace-pre-line">
            <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[#d9a05b] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.8]">
              {post.content}
            </p>
          </article>

          {/* Views & Likes counter footer */}
          <div className="flex items-center justify-between py-4 border-t border-gray-200 text-gray-500 text-sm">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5 text-gray-600 font-medium">
                <Eye className="w-4 h-4 text-[#d9a05b]" />
                {views} {views === 1 ? "view" : "views"}
              </span>
              <span className="flex items-center gap-1.5 text-gray-600 font-medium">
                <Heart className={`w-4 h-4 ${didLike ? "fill-rose-500 text-rose-500" : "text-gray-400"}`} />
                {likesCount} {likesCount === 1 ? "like" : "likes"}
              </span>
            </div>

            <button
              onClick={handleTogglePostLike}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                didLike
                  ? "bg-rose-500 text-white shadow-sm"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${didLike ? "fill-white" : ""}`} />
              {didLike ? "Liked" : "Like post"}
            </button>
          </div>
        </div>

        {/* Divider */}
        <hr className="my-12 border-gray-200" />

        {/* ── Comments Section ── */}
        <div id="comments-section">
          <div className="flex items-center gap-3 mb-8">
            <h3 className="text-2xl font-serif font-bold text-gray-900">
              Comments
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-bold">
              {comments.length}
            </span>
          </div>

          {/* Comment error alert */}
          {commentError && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
              <p>{commentError}</p>
            </div>
          )}

          {/* Comment input form */}
          <form onSubmit={handleCommentSubmit} className="flex gap-4 mb-10">
            <div className="w-10 h-10 rounded-full bg-[#d67b58] flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-xs">
              {activeUser?.user_metadata?.name?.substring(0, 2).toUpperCase() ||
                activeUser?.email?.substring(0, 2).toUpperCase() ||
                "?"}
            </div>
            <div className="flex-1">
              <textarea
                value={commentInput}
                onChange={(e) => {
                  setCommentInput(e.target.value);
                  if (commentError) setCommentError(null);
                }}
                placeholder={activeUser ? "Share your thoughts on this story..." : "Please log in to leave a comment..."}
                disabled={!activeUser || isSubmittingComment}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all disabled:bg-gray-50 disabled:cursor-not-allowed"
                rows={3}
              />
              <div className="mt-3 flex items-center justify-between">
                {!activeUser ? (
                  <p className="text-xs text-gray-500">
                    <Link to="/auth/Login" className="text-[#a96e28] font-bold underline hover:text-[#d9a05b]">
                      Log in
                    </Link>{" "}
                    to join the conversation.
                  </p>
                ) : (
                  <span className="text-xs text-gray-400">
                    Commenting as <strong className="text-gray-700">{activeUser.user_metadata?.name || activeUser.email?.split("@")[0]}</strong>
                  </span>
                )}
                <button
                  type="submit"
                  disabled={!activeUser || !commentInput.trim() || isSubmittingComment}
                  className="flex items-center gap-2 px-5 py-2 rounded-full bg-gray-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmittingComment ? "Posting..." : "Comment"}
                </button>
              </div>
            </div>
          </form>

          {/* Comments List */}
          {comments.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl">
              <svg className="w-10 h-10 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-400 text-sm">
                No comments yet. Be the first to share your thoughts!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={activeUser?.id}
                  onToggleLike={handleToggleCommentLike}
                  onDelete={handleDeleteComment}
                  isLikeLoading={!!commentLikeLoading[comment.id]}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          Section 2 — Related Posts (Suggestions)
          ═══════════════════════════════════════ */}
      {relatedPosts.length > 0 && (
        <section>
          <div className="mb-8 flex items-baseline gap-3">
            <h2 className="text-[28px] font-serif font-bold text-gray-900">
              You might also like
            </h2>
            <span className="text-gray-500 text-[15px]">
              more from {post.category || "this category"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedPosts.map((p) => (
              <Card key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default PostPage;
