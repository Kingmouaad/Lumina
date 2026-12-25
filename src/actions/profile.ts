"use server";

import { refresh } from "next/cache";
import { firstError, profileSchema } from "@/lib/schemas";
import type { Result } from "@/lib/types";
import * as people from "@/server/people";
import { PhotoError } from "@/server/photos";
import { allow, TOO_FAST } from "@/server/rate-limit";
import { requireUser } from "@/server/session";

export async function updateProfile(input: { name: string; bio: string }): Promise<Result> {
  const user = await requireUser();
  const profile = profileSchema.safeParse(input);
  if (!profile.success) return { ok: false, error: firstError(profile.error) };
  if (!(await allow("profile", user.id))) return { ok: false, error: TOO_FAST };
  await people.updateProfile(user.id, profile.data);
  refresh();
  return { ok: true, data: null };
}

/** Without a photo in the form, the profile photo is taken away. */
export async function updatePortrait(form: FormData): Promise<Result> {
  const user = await requireUser();
  const file = form.get("photo");
  if (!(await allow("photo", user.id))) return { ok: false, error: TOO_FAST };
  try {
    await people.setPortrait(user.id, file instanceof File ? file : null);
  } catch (error) {
    if (error instanceof PhotoError) return { ok: false, error: error.message };
    throw error;
  }
  refresh();
  return { ok: true, data: null };
}
