import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Join" };

export default async function Page({ searchParams }: PageProps<"/sign-up">) {
  return <AuthPage mode="sign-up" next={(await searchParams).next} />;
}
