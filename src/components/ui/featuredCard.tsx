import { useNavigate } from "react-router";
import type { Post } from "../../data/types";

export const FeaturedCard = ({ post }: { post: Post }) => {
  const navigate = useNavigate();

  // Use fallbacks in case the db is completely empty/mocking
  const authorInitials = post.author ? post.author.substring(0, 2).toUpperCase() : "LU";
  const authorName = post.author || "Lumina Writer";
  const title = post.title || "The quiet luxury of doing one thing at a time";
  const contentPreview = post.content || "We optimized our way into busyness. Here is a gentler case for single-tasking, margins, and the underrated art of paying attention.";
  
  return (
    <article
      onClick={() => navigate(`/post/${post.id}`)}
      className="group flex flex-col md:flex-row overflow-hidden rounded-2xl border border-gray-200 bg-white hover:shadow-lg transition-all duration-300 cursor-pointer"
    >
      <div className="relative md:w-[45%] bg-gray-100 flex items-center justify-center min-h-[300px] md:min-h-[400px] overflow-hidden">
        {post.image ? (
          <img
            src={post.image}
            alt={title}
            onError={(e) => {
              e.currentTarget.src = "/images/algerian_food_featured.jpg";
            }}
            className="absolute inset-0 object-cover w-full h-full transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <svg className="w-10 h-10 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
            <span className="text-sm font-medium">No cover</span>
          </div>
        )}
      </div>
      <div className="md:w-[55%] p-8 md:p-12 flex flex-col justify-center">
        <div className="mb-5">
          <span className="inline-block bg-[#f8e5c1] text-[#a96e28] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
            {post.category || "IDEAS"}
          </span>
        </div>
        <h2 className="text-3xl md:text-[2.5rem] font-serif font-bold text-gray-900 mb-5 leading-[1.1] group-hover:text-[#d9a05b] transition-colors duration-300">
          {title}
        </h2>
        <p className="text-gray-500 text-[17px] mb-8 leading-relaxed line-clamp-3">
          {contentPreview}
        </p>
        <div className="flex items-center mt-auto">
          <div className="w-10 h-10 rounded-full bg-[#825bc5] flex items-center justify-center text-white text-sm font-bold mr-3 tracking-wider">
            {authorInitials}
          </div>
          <div>
            <p className="text-[13px] font-bold text-gray-900">{authorName}</p>
            <p className="text-[13px] text-gray-500">
              {new Date(post.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {Math.max(1, Math.ceil((post.content?.length || 1000) / 1000))} min read
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};

