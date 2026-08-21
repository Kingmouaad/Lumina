import React from "react";
import type { Comment } from "../../data/types";
import { Heart, Trash2 } from "lucide-react";

interface CommentItemProps {
  comment: Comment;
  currentUserId?: string;
  onToggleLike: (commentId: string) => void;
  onDelete?: (commentId: string) => void;
  isLikeLoading?: boolean;
}

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  currentUserId,
  onToggleLike,
  onDelete,
  isLikeLoading = false,
}) => {
  const authorName = comment.authorName || comment.author || "Anonymous Reader";
  const authorInitials = authorName.substring(0, 2).toUpperCase();
  const isAuthor = currentUserId && comment.userId === currentUserId;

  const formattedDate = comment.createdAt
    ? new Date(comment.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Just now";

  return (
    <div className="p-5 rounded-2xl border border-gray-100 bg-white hover:border-gray-200 transition-all shadow-xs group">
      <div className="flex items-center justify-between mb-3">
        {/* Author info */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#825bc5] to-[#d67b58] text-white font-bold text-xs flex items-center justify-center shadow-xs">
            {authorInitials}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">
              {authorName}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{formattedDate}</p>
          </div>
        </div>

        {/* Action buttons (Like & Delete) */}
        <div className="flex items-center gap-2">
          {/* Like comment button */}
          <button
            onClick={() => onToggleLike(comment.id)}
            disabled={isLikeLoading}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              comment.didLike
                ? "bg-rose-50 text-rose-600 border border-rose-200"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent"
            } ${isLikeLoading ? "opacity-60 cursor-wait" : ""}`}
            title={
              currentUserId
                ? comment.didLike
                  ? "Unlike comment"
                  : "Like comment"
                : "Log in to like"
            }
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                comment.didLike
                  ? "fill-rose-500 text-rose-500 scale-110"
                  : "text-gray-400"
              }`}
            />
            <span>{comment.likesCount || 0}</span>
          </button>

          {/* Delete comment button */}
          {isAuthor && onDelete && (
            <button
              onClick={() => onDelete(comment.id)}
              className="p-1.5 text-gray-300 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              title="Delete comment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Comment text body */}
      <p className="text-gray-700 text-sm leading-relaxed pl-12 whitespace-pre-wrap">
        {comment.content}
      </p>
    </div>
  );
};
