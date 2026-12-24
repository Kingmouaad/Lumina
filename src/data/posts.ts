import { supabase } from "../lib/supabase/supabase.client";
import type { Post } from "./types";
import { mapSnakeToCamel } from "../lib/mapper";

export const DEFAULT_POST_IMAGES: Record<string, string> = {
  "fasting-in-ramadan": "/images/ramadan_fasting_iftar.jpg",
  "alchemy-of-algerian-gastronomy": "/images/algerian_food_featured.jpg",
  "makroudh-orange-blossom-and-mint": "/images/algerian_makroudh_pastry.jpg",
  "surah-ad-duha-and-divine-reassurance": "/images/quran_tafsir_ad_duha.jpg",
  "miracles-of-the-messenger-isra-and-moon": "/images/prophet_miracles_crescent.jpg",
};

export function resolvePostImage(item: any): string | undefined {
  if (!item) return undefined;
  const title = (item.title || "").toLowerCase();
  const slug = (item.slug || "").toLowerCase();

  if (title.includes("fasting") || slug.includes("fasting")) {
    return "/images/ramadan_fasting_iftar.jpg";
  }
  if (title.includes("algerian gastronomy") || title.includes("couscous") || slug.includes("algerian-gastronomy")) {
    return "/images/algerian_food_featured.jpg";
  }
  if (title.includes("makroudh") || slug.includes("makroudh")) {
    return "/images/algerian_makroudh_pastry.jpg";
  }
  if (title.includes("ad-duha") || title.includes("tafsir") || slug.includes("ad-duha")) {
    return "/images/quran_tafsir_ad_duha.jpg";
  }
  if (title.includes("miracles of the messenger") || slug.includes("miracles")) {
    return "/images/prophet_miracles_crescent.jpg";
  }
  if (item.image && item.image.trim().length > 0) {
    return item.image;
  }
  return undefined;
}

export async function getFeaturedPost(): Promise<Post> {
  const { data, error } = await supabase().from("posts").select("*, categories(name)").order("views", { ascending: false }).limit(1).single();
  if (error) throw error;
  const mapped = mapSnakeToCamel(data) as Post;
  return {
    ...mapped,
    category: data.categories?.name || "Article",
    image: resolvePostImage(mapped) || mapped.image,
  };
} 

// One more than the 9 shown: the caller drops the featured post, so this query
// does not have to wait for it.
export async function getHomePosts(): Promise<Post[]> {
  const { data, error } = await supabase().from("posts").select("*, categories(name)").order("created_at", {ascending: true}).limit(10);
  if (error) throw error;
  return data.map((item: any) => {
    const mapped = mapSnakeToCamel(item) as Post;
    return {
      ...mapped,
      category: item.categories?.name || "Article",
      image: resolvePostImage(mapped) || mapped.image,
    };
  });
}

export async function getPosts(): Promise<Post[]> {
  const { data, error } = await supabase().from("posts").select("*, categories(name)");
  if (error) throw error;
  return data.map((item: any) => {
    const mapped = mapSnakeToCamel(item) as Post;
    return {
      ...mapped,
      category: item.categories?.name || "Article",
      image: resolvePostImage(mapped) || mapped.image,
    };
  });
}

export async function getPostById(id: string): Promise<Post | null> {
  const { data, error } = await supabase()
    .from("posts")
    .select("*, categories(name)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching post by id:", error);
    return null;
  }
  if (!data) return null;

  const mapped = mapSnakeToCamel(data) as Post;
  return {
    ...mapped,
    category: data.categories?.name || "Article",
    image: resolvePostImage(mapped) || mapped.image,
  } as Post;
}

export async function getCategories(): Promise<{ id: string; name: string }[]> {
  const { data, error } = await supabase().from("categories").select("*");
  if (error) {
    console.warn("Could not fetch categories, using defaults:", error.message);
    return [
      { id: "ideas", name: "Ideas" },
      { id: "food", name: "Food" },
      { id: "travel", name: "Travel" },
      { id: "living", name: "Living" },
      { id: "culture", name: "Culture" },
    ];
  }
  return data && data.length > 0
    ? data
    : [
        { id: "ideas", name: "Ideas" },
        { id: "food", name: "Food" },
        { id: "travel", name: "Travel" },
        { id: "living", name: "Living" },
        { id: "culture", name: "Culture" },
      ];
}

export async function getAllPostByUserId(userId: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select("*, categories(name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map((item: any) => ({
    ...mapSnakeToCamel(item),
    category: item.categories?.name || "Article",
  })) as Post[];
}

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base ? `${base}-${Date.now().toString().slice(-4)}` : `story-${Date.now()}`;
}

export async function createPost(
  post: Partial<Post> & { userId?: string; categoryId?: string }
): Promise<Post> {
  const payload: any = {
    title: post.title || "Untitled story",
    slug: generateSlug(post.title || "story"),
    content: post.content || "",
    status: post.status || "draft",
    ...(post.image ? { image: post.image } : {}),
    ...(post.userId ? { user_id: post.userId } : {}),
    ...(post.categoryId ? { category_id: post.categoryId } : {}),
  };

  const { data, error } = await supabase()
    .from("posts")
    .insert([payload])
    .select("*, categories(name)")
    .single();

  if (error) {
    // If categories join fails on insert, fallback without join
    const fallback = await supabase()
      .from("posts")
      .insert([payload])
      .select("*")
      .single();
    if (fallback.error) throw fallback.error;
    return mapSnakeToCamel(fallback.data) as Post;
  }

  return {
    ...mapSnakeToCamel(data),
    category: data.categories?.name || "Article",
  } as Post;
}

export async function updatePost(
  id: string,
  changes: Partial<Post> & { categoryId?: string }
): Promise<Post> {
  const payload: any = {
    updated_at: new Date().toISOString(),
  };
  if (changes.title !== undefined) {
    payload.title = changes.title;
    payload.slug = generateSlug(changes.title);
  }
  if (changes.content !== undefined) payload.content = changes.content;
  if (changes.status !== undefined) payload.status = changes.status;
  if (changes.image !== undefined) payload.image = changes.image;
  if (changes.categoryId !== undefined) payload.category_id = changes.categoryId;

  const { data, error } = await supabase()
    .from("posts")
    .update(payload)
    .eq("id", id)
    .select("*, categories(name)")
    .single();

  if (error) {
    const fallback = await supabase()
      .from("posts")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (fallback.error) throw fallback.error;
    return mapSnakeToCamel(fallback.data) as Post;
  }

  return {
    ...mapSnakeToCamel(data),
    category: data.categories?.name || "Article",
  } as Post;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase().from("posts").delete().eq("id", id);
  if (error) throw error;
}

export async function searchPosts(query: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select("*, categories(name)")
    .ilike("title", `%${query}%`);
  if (error) throw error;
  return data.map((item: any) => ({
    ...mapSnakeToCamel(item),
    category: item.categories?.name || "Article",
  })) as Post[];
}

export async function incrementPostViews(id: string): Promise<number> {
  try {
    const { data, error } = await supabase().rpc("increment_post_views", {
      p_post_id: id,
    });
    if (!error && typeof data === "number") {
      return data;
    }
  } catch (err) {
    console.warn("RPC increment_post_views call failed, falling back to direct update:", err);
  }

  // Fallback: fetch current views and increment
  const { data: currentPost } = await supabase()
    .from("posts")
    .select("views")
    .eq("id", id)
    .maybeSingle();

  const nextViews = ((currentPost?.views as number) || 0) + 1;
  await supabase()
    .from("posts")
    .update({ views: nextViews })
    .eq("id", id);

  return nextViews;
}

export async function getPostLikes(
  postId: string,
  currentUserId?: string
): Promise<{ count: number; didLike: boolean }> {
  const { data, error } = await supabase()
    .from("likes")
    .select("user_id, did_like")
    .eq("post_id", postId)
    .eq("did_like", true);

  if (error) {
    console.error("Error fetching post likes:", error);
    return { count: 0, didLike: false };
  }

  const count = data?.length || 0;
  const didLike = currentUserId
    ? data?.some((like: any) => like.user_id === currentUserId) || false
    : false;

  return { count, didLike };
}

export async function togglePostLike(
  postId: string,
  userId: string
): Promise<{ count: number; didLike: boolean }> {
  const { data: existing, error: checkError } = await supabase()
    .from("likes")
    .select("user_id, post_id, did_like")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (checkError) throw checkError;

  let newDidLike = true;

  if (existing) {
    newDidLike = !existing.did_like;
    const { error: updateError } = await supabase()
      .from("likes")
      .update({
        did_like: newDidLike,
        updated_at: new Date().toISOString(),
      })
      .eq("post_id", postId)
      .eq("user_id", userId);

    if (updateError) throw updateError;
  } else {
    const { error: insertError } = await supabase()
      .from("likes")
      .insert([
        {
          post_id: postId,
          user_id: userId,
          did_like: true,
        },
      ]);

    if (insertError) throw insertError;
    newDidLike = true;
  }

  return await getPostLikes(postId, userId);
}

