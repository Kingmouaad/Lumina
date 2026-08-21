import { useNavigate, useRouteLoaderData } from "react-router";
import type { Post } from "../../data/types";
import type { User } from "@supabase/supabase-js";

export const Card = ({ post }: { post: Post }) => {
  const navigate = useNavigate();
  const rootData = useRouteLoaderData("root") as
    | { user: User | null }
    | undefined;
  const user = rootData?.user || null;

  // Resolve author: if the post belongs to the current user, show their name
  const resolvedAuthor =
    user && post.userId === user.id
      ? user.user_metadata?.name || user.email?.split("@")[0] || "You"
      : post.author || "Lumina Writer";

  const authorInitials = resolvedAuthor.substring(0, 2).toUpperCase();
  const authorName = resolvedAuthor;
  const title = post.title || "What a jar of miso taught me about patience";
  const contentPreview = post.content || "Fermentation runs on its own clock. A season spent waiting for koji to do its work, and what it...";

  return (
    <article
      onClick={() => navigate(`/post/${post.id}`)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm h-full hover:shadow-lg transition-all duration-300 cursor-pointer"
    >
      <div className="bg-gray-100 flex items-center justify-center h-48 md:h-[220px] overflow-hidden">
        {post.image ? (
          <img
            src={post.image}
            alt={title}
            onError={(e) => {
              e.currentTarget.src = "/images/ramadan_fasting_iftar.jpg";
            }}
            className="object-cover w-full h-full transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <svg className="w-8 h-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
            <span className="text-xs font-medium">Drop cover</span>
          </div>
        )}
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
          <span className="inline-block bg-[#f8e5c1] text-[#a96e28] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">
            {post.category || "FOOD"}
          </span>
        </div>
        <h3 className="text-xl font-serif font-bold text-gray-900 mb-3 leading-snug line-clamp-2 group-hover:text-[#d9a05b] transition-colors duration-300">
          {title}
        </h3>
        <p className="text-gray-500 text-[14px] mb-6 line-clamp-3 leading-relaxed flex-grow">
          {contentPreview}
        </p>
        <div className="flex items-center mt-auto pt-2">
          <div className="w-8 h-8 rounded-full bg-[#d67b58] flex items-center justify-center text-white text-[10px] font-bold mr-3 tracking-wider">
            {authorInitials}
          </div>
          <div className="flex-grow flex justify-between items-center">
            <p className="text-[12px] font-bold text-gray-900">{authorName}</p>
            <p className="text-[11px] text-gray-500">
              {new Date(post.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {Math.max(1, Math.ceil((post.content?.length || 1000) / 1000))} min read
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};
