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
