import { supabase } from "../lib/supabase/supabase.client";
import type { Post } from "./types";
import { mapSnakeToCamel } from "../lib/mapper";

export async function getFeaturedPost(): Promise<Post> {
  const { data, error } = await supabase().from("posts").select("*").order("likes", { ascending: false }).limit(1).single();
  if (error) throw error;
  return mapSnakeToCamel(data) as Post;
} 

export async function getHomePosts(): Promise<Post[]> {
  const featuredPost = await getFeaturedPost();
  const { data, error } = await supabase().from("posts").select("*").neq("id", featuredPost.id).order("created_at", {ascending: true}).limit(9);
  if (error) throw error;
  return data.map((item: any) => mapSnakeToCamel(item)) as Post[];
}

export async function getAllPostByUserId(userId: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select("*")
    .eq("user_id", userId);
  if (error) throw error;
  return data.map((item: any) => mapSnakeToCamel(item)) as Post[];
}

export async function createPost(
  post: Omit<Post, "id" | "created_at" | "updated_at" | "views">,
): Promise<Post> {
  const { error } = await supabase().from("posts").insert(post);
  if (error) throw error;
  return post as Post;
}

export async function updatePost(
  id: string,
  changes: Partial<Post>,
): Promise<void> {
  const { error } = await supabase().from("posts").update(changes).eq("id", id);
  if (error) throw error;
  return;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase().from("posts").delete().eq("id", id);
  if (error) throw error;
}
