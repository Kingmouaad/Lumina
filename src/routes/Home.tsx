import { useLoaderData } from "react-router";
import type { Post } from "../data/types";
import { getFeaturedPost, getHomePosts } from "../data/posts";
import { FeaturedCard } from "../components/ui/featuredCard";
import { Card } from "../components/ui/Card";

export async function PagePostsloader() {
  try {
    const [featured, latest] = await Promise.all([
      getFeaturedPost(),
      getHomePosts(),
    ]);
    return {
      featured,
      latest: latest.filter((post) => post.id !== featured.id).slice(0, 9),
    };
  } catch (error) {
    console.error("Failed to load posts", error);
    return { featured: null, latest: [] };
  }
}

const Home = () => {
  // Use loader data to retrieve fetched posts
  const { featured, latest } = useLoaderData() as {
    featured: Post | null;
    latest: Post[];
  };

  return (
    <div className="py-10 space-y-20">
      {/* Featured Section */}
      <section>
        <div className="flex items-center gap-2 mb-6 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-[#d9a05b]"></span>
          FEATURED
        </div>

        {featured ? (
          <FeaturedCard post={featured} />
        ) : (
          <div className="p-8 text-center text-gray-500 border rounded-2xl bg-gray-50">
            No featured post available.
          </div>
        )}
      </section>

      {/* Latest Stories Section */}
      <section>
        <div className="mb-8 flex items-baseline gap-3">
          <h2 className="text-[28px] font-serif font-bold text-gray-900">
            Latest stories
          </h2>
          <span className="text-gray-500 text-[15px]">
            fresh from the community
          </span>
        </div>

        {latest && latest.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {latest.map((post) => (
              <Card key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500 border rounded-2xl bg-gray-50">
            No recent posts available.
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
