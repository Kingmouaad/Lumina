import type { Metadata } from "next";
import Link from "next/link";
import { ProfileForm } from "@/components/profile-form";
import { getWriter } from "@/server/people";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Your profile" };

export default async function Profile() {
  const user = await requireUser();
  const writer = (await getWriter(user.id))!;
  return (
    <div className="wrap pt-10 md:pt-16">
      <h1 className="title text-[48px] md:text-[80px]">Your profile</h1>
      <p className="mt-3 text-[17px]">
        This is what readers see on <Link href={`/writer/${user.id}`} className="link">your page</Link>.
      </p>
      <ProfileForm name={writer.name} bio={writer.bio} image={writer.image} email={user.email} />
    </div>
  );
}
