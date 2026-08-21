import { useLoaderData, redirect } from "react-router";
import type { Post } from "../data/types";
import { searchPosts } from "../data/posts";
import { Card } from "../components/ui/Card";

export async function searchLoader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  if (!q) {
    return { posts: [], q: "" };
  }
  const posts = await searchPosts(q);
  return { posts, q };
}

export async function searchAction({ request }: { request: Request }) {
  const formData = await request.formData();
  const q = formData.get("q") || "";
  return redirect(`/Search?q=${q}`);
}

export default function Search() {
  const { posts, q } = useLoaderData() as { posts: Post[]; q: string };

  return (
    <article className="py-10">
      {/* Header section with title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-gray-100 pb-6">
        <div>
          <span className="text-gray-500 text-sm font-bold tracking-widest uppercase mb-2 block">
            Search Results for
          </span>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#d9a05b] transition-all duration-300 break-words">
            {q ? `"${q}"` : "Nothing"}
          </h1>
        </div>
      </div>

      {/* Posts grid */}
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Card key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border border-dashed border-gray-200 rounded-2xl bg-gray-50">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">
            {q ? `No posts found for "${q}".` : "Start typing to search for posts."}
          </p>
        </div>
      )}
    </article>
  );
}