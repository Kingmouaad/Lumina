import { supabase } from "../lib/supabase/supabase.client";
import type { Post} from "./types";

export async function getPosts(): Promise<Post[]> {
  const { data, error } = await supabase().from("posts").select("*")
  if (error) throw error;
  return data as Post[];
}

export async function getAllPostByUserId(userId: string): Promise<Post[]> {
  const {data,error}=await supabase().from("posts").select("*").eq("user_id",userId)
  if (error) throw error;
  return data as Post[];
}

export async function createPost(
  post: Omit<Post, 'id' | 'created_at' | 'updated_at'|'views'>
): Promise<Post> {
  const {error}=await supabase().from("posts").insert(post)
  if (error) throw error;
  return post as Post;
}

export async function updatePost(
  id: string,
  changes: Partial<Post>
): Promise<Post> {
  const {error}=await supabase().from("posts").update(changes).eq("id",id)
  if (error) throw error;
  return ;
}

export async function deletePost(id: string): Promise<void> {
  const {error}=await supabase().from("posts").delete().eq("id",id)
  if (error) throw error;
}
