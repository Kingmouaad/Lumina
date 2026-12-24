import { use, useState } from "react";
import { useRouteLoaderData } from "react-router";
import type { Post } from "../data/types";
import { Card } from "../components/ui/Card";

export function Category() {
  const rootData = useRouteLoaderData("root") as { posts: Promise<Post[]> };
  const posts = use(rootData.posts);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Extract unique categories from posts, filtering out empty ones, and keeping "All" at the start
  const uniqueCategories = Array.from(
    new Set(posts.map((p) => p.category || "Article"))
  );
  const categories = ["All", ...uniqueCategories];

  // Filter posts based on selected category
  const filteredPosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((p) => (p.category || "Article") === selectedCategory);

  return (
    <article className="py-10">
      {/* Header section with title and filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-gray-100 pb-6">
        {/* First div: Category Name */}
        <div>
          <span className="text-gray-500 text-sm font-bold tracking-widest uppercase mb-2 block">
            Browsing Category
          </span>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#d9a05b] capitalize transition-all duration-300">
            {selectedCategory}
          </h1>
        </div>

        {/* Second div: Select filter */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="category-select"
            className="text-gray-500 text-sm font-medium"
          >
            Filter by:
          </label>
          <div className="relative">
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-full pl-6 pr-12 py-3 text-gray-800 text-sm font-bold shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all cursor-pointer min-w-[140px]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Posts grid */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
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
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">
            No posts found in this category.
          </p>
        </div>
      )}
    </article>
  );
}