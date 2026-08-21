import { useState, useMemo } from "react";
import {
  Link,
  useNavigate,
  useRouteLoaderData,
  useRevalidator,
} from "react-router";
import type { Post, User } from "../data/types";
import { updatePost, deletePost } from "../data/posts";
import {
  Eye,
  Pen,
  Trash2,
  Plus,
  Sparkles,
  BookOpen,
} from "lucide-react";

type TabType = "all" | "published" | "draft";

export default function Dashboard() {
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const rootData = useRouteLoaderData("root") as
    | { posts: Post[]; user: User | null }
    | undefined;

  const posts = rootData?.posts || [];
  const user = rootData?.user || null;

  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);

  // Filter posts belonging to the authenticated user
  const userPosts = useMemo(() => {
    if (!user) return [];
    return posts.filter((p) => p.userId === user.id);
  }, [posts, user]);

  // Tab counts
  const publishedCount = userPosts.filter(
    (p) => p.status === "published"
  ).length;
  const draftCount = userPosts.filter(
    (p) => p.status === "draft"
  ).length;
  const allCount = userPosts.length;

  // Filter by active tab
  const filteredPosts = useMemo(() => {
    switch (activeTab) {
      case "published":
        return userPosts.filter((p) => p.status === "published");
      case "draft":
        return userPosts.filter((p) => p.status === "draft");
      case "all":
      default:
        return userPosts;
    }
  }, [userPosts, activeTab]);

  // Actions
  const handleTogglePublish = async (post: Post) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    setLoadingActionId(post.id);
    try {
      await updatePost(post.id, { status: nextStatus });
      revalidator.revalidate();
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setLoadingActionId(null);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this story?")) return;
    setLoadingActionId(postId);
    try {
      await deletePost(postId);
      revalidator.revalidate();
    } catch (err) {
      console.error("Failed to delete story:", err);
    } finally {
      setLoadingActionId(null);
    }
  };

  // Format date helper
  const formatDate = (post: Post) => {
    const rawDate = post.updatedAt || post.createdAt || Date.now();
    const dateObj = new Date(rawDate);
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "today";
    if (diffDays === 1) return "1d ago";
    if (diffDays < 7) return `${diffDays}d ago`;

    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (!user) {
    return (
      <div className="py-20 text-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-full bg-[#fae8d2] flex items-center justify-center mx-auto mb-4 text-[#8c572a]">
          <BookOpen size={24} />
        </div>
        <h2 className="text-2xl font-serif font-bold text-[#1e1711] mb-2">
          Sign in to view your dashboard
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Access all your drafted ideas and published essays in one calm place.
        </p>
        <Link
          to="/auth/Login"
          className="inline-flex items-center gap-2 bg-[#d9a05b] hover:bg-[#c9914d] text-[#2b1b0d] font-semibold text-sm px-6 py-3 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
      {/* ── Header Title & New Story Button ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#1e1711] tracking-tight">
            Your stories
          </h1>
          <p className="text-gray-500 text-sm mt-1.5 font-normal">
            Manage your drafts, publish essays, and track reader views.
          </p>
        </div>

        <Link
          to="/write"
          className="inline-flex items-center gap-2 bg-[#d9a05b] hover:bg-[#c9914d] active:scale-[0.98] text-[#2b1b0d] font-semibold text-sm px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Pen size={14} className="stroke-[2.5]" />
          <span>New story</span>
        </Link>
      </div>

      {/* ── Filter Tabs ── */}
      <div className="flex items-center gap-8 border-b border-gray-200/80 mb-6 text-sm">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`pb-3 font-medium transition-all relative cursor-pointer ${
            activeTab === "all"
              ? "text-[#1e1711] font-bold"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          <span>All</span>{" "}
          <span className="text-xs text-gray-400 font-normal ml-0.5">
            {allCount}
          </span>
          {activeTab === "all" && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d9a05b]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("published")}
          className={`pb-3 font-medium transition-all relative cursor-pointer ${
            activeTab === "published"
              ? "text-[#1e1711] font-bold"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          <span>Published</span>{" "}
          <span className="text-xs text-gray-400 font-normal ml-0.5">
            {publishedCount}
          </span>
          {activeTab === "published" && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d9a05b]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("draft")}
          className={`pb-3 font-medium transition-all relative cursor-pointer ${
            activeTab === "draft"
              ? "text-[#1e1711] font-bold"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          <span>Drafts</span>{" "}
          <span className="text-xs text-gray-400 font-normal ml-0.5">
            {draftCount}
          </span>
          {activeTab === "draft" && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d9a05b]" />
          )}
        </button>
      </div>

      {/* ── Stories List ── */}
      {filteredPosts.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-dashed border-gray-200 p-8">
          <div className="w-12 h-12 rounded-full bg-[#f8f5ee] flex items-center justify-center mx-auto mb-3 text-[#b3854b]">
            <Sparkles size={20} />
          </div>
          <h3 className="font-serif font-bold text-lg text-[#1e1711] mb-1">
            No stories in {activeTab}
          </h3>
          <p className="text-gray-400 text-xs max-w-sm mx-auto mb-5">
            {activeTab === "draft"
              ? "You don't have any drafts in progress."
              : activeTab === "published"
              ? "Publish your first essay to share it with the Lumina community."
              : "Write your thoughts and craft something meaningful today."}
          </p>
          <Link
            to="/write"
            className="inline-flex items-center gap-1.5 bg-[#d9a05b] hover:bg-[#c9914d] text-[#2b1b0d] font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Plus size={14} />
            <span>Write a story</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredPosts.map((post) => {
            const isPublished = post.status === "published";
            const isDraft = post.status === "draft";
            const isLoadingThis = loadingActionId === post.id;

            return (
              <div
                key={post.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100/90 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.03)] hover:border-gray-200 hover:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.06)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* ── Left Side: Cover & Info ── */}
                <div className="flex items-center gap-4 min-w-0">
                  {/* Thumbnail / Cover Box */}
                  <div
                    onClick={() => navigate(`/write/${post.id}`)}
                    className="w-20 h-16 sm:w-24 sm:h-18 rounded-xl bg-[#faf7f2] border border-dashed border-gray-200/90 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer group relative"
                  >
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-[10.5px] text-gray-400 text-center px-1 font-medium leading-tight group-hover:text-gray-600">
                        Drop image
                      </span>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="min-w-0">
                    {/* Status badge + Category + Date */}
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      {isPublished && (
                        <span className="bg-[#fae8d2] text-[#8c572a] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          PUBLISHED
                        </span>
                      )}
                      {isDraft && (
                        <span className="bg-[#e8edf2] text-[#3e5f7e] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          DRAFT
                        </span>
                      )}

                      <span className="text-gray-400 text-[11.5px]">
                        {post.category || "Ideas"} ·{" "}
                        {isPublished
                          ? `Published ${formatDate(post)}`
                          : `Edited ${formatDate(post)}`}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() =>
                        navigate(isPublished ? `/post/${post.id}` : `/write/${post.id}`)
                      }
                      className="font-serif font-bold text-base sm:text-lg text-[#1e1711] mt-1.5 truncate cursor-pointer hover:text-[#d9a05b] transition-colors"
                      title={post.title}
                    >
                      {post.title || "Untitled story"}
                    </h3>
                  </div>
                </div>

                {/* ── Right Side: Stats & Action Buttons ── */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                  {/* Views counter */}
                  <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Eye size={14} className="stroke-[1.75] text-[#d9a05b]" />
                      <span>{post.views && post.views > 0 ? `${post.views} views` : "0 views"}</span>
                    </span>
                  </div>

                  {/* Buttons Group */}
                  <div className="flex items-center gap-2">
                    {/* Publish / Unpublish toggle */}
                    {isPublished ? (
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        disabled={isLoadingThis}
                        className="px-3.5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-all cursor-pointer disabled:opacity-50"
                      >
                        Unpublish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        disabled={isLoadingThis}
                        className="px-3.5 py-1.5 rounded-xl bg-gray-900 text-white hover:bg-gray-800 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                      >
                        Publish
                      </button>
                    )}

                    {/* Edit button */}
                    <Link
                      to={`/write/${post.id}`}
                      className="px-3.5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-all"
                    >
                      Edit
                    </Link>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      disabled={isLoadingThis}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50/80 border border-transparent hover:border-red-100 transition-all cursor-pointer disabled:opacity-50"
                      title="Delete story"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
