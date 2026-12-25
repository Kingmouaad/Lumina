import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

/** `cache` means the layout, the page and its sections share one lookup per request. */
export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

/** Call first in every private page and server action. */
export async function requireUser() {
  return (await getUser()) ?? redirect("/sign-in");
}
