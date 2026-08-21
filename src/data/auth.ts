import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase/supabase.client";

export async function signup(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  const { data, error } = await supabase().auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
    },
  });
  if (error) throw error;
  return data.user as User;
}

export async function login(email: string, password: string): Promise<User> {
  const { data, error } = await supabase().auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data.user;
}

export async function logout(): Promise<void> {
  const { error } = await supabase().auth.signOut();
  if (error) throw error;
}

// null when logged out — callers must handle it, that's the login check
export async function getUser(): Promise<User | null> {
  const { data } = await supabase().auth.getSession();
  return data.session?.user || null;
}

export async function signInWithGoogle(): Promise<void> {
  const { error } = await supabase().auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) throw error;
}

export interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  type: string;
  image: string | null;
  description: string | null;
  createdAt?: Date;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase()
    .from("users")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }

  return data;
}

export async function updateUserProfile(
  userId: string,
  updates: { name?: string; description?: string; image?: string; type?: string }
): Promise<void> {
  const payload: any = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.image !== undefined) payload.image = updates.image;
  if (updates.type !== undefined) payload.type = updates.type;

  const { error: dbError } = await supabase()
    .from("users")
    .update(payload)
    .eq("id", userId);

  if (dbError) throw dbError;

  // Also sync user metadata in Supabase auth
  try {
    await supabase().auth.updateUser({
      data: {
        name: updates.name,
        image: updates.image,
      },
    });
  } catch (err) {
    console.warn("Could not sync auth metadata:", err);
  }
}

export async function deleteUserAccount(): Promise<void> {
  try {
    const { error: rpcError } = await supabase().rpc("delete_user_account");
    if (rpcError) throw rpcError;
  } catch (err) {
    console.warn("RPC delete_user_account failed, falling back to direct delete:", err);
    const { data: sessionData } = await supabase().auth.getSession();
    if (sessionData.session?.user) {
      await supabase().from("users").delete().eq("id", sessionData.session.user.id);
    }
  }
  await logout();
}

