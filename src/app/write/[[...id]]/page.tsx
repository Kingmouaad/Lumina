import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Editor } from "@/components/editor";
import { idSchema } from "@/lib/schemas";
import { getOwnStory } from "@/server/posts";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Write" };

export default async function Write({ params }: PageProps<"/write/[[...id]]">) {
  const user = await requireUser();
  const [id] = (await params).id ?? [];
  if (!id) return <Editor key="new" id={null} published={false} photos={[]} story={{ title: "", body: "", topic: "life", coverKey: null, coverAlt: "", coverCaption: "" }} />;
  const story = idSchema.safeParse(id).success ? await getOwnStory(user.id, id) : null;
  if (!story) notFound();
  const { title, body, topic, coverKey, coverAlt, coverCaption } = story;
  return <Editor key={id} id={id} published={story.publishedAt !== null} photos={story.photos} story={{ title, body, topic, coverKey, coverAlt, coverCaption }} />;
}
