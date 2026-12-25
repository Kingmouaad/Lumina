import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Empty, Pages, StoryList } from "@/components/story";
import { pageNumber } from "@/lib/page-number";
import { getWriter } from "@/server/people";
import { listStories } from "@/server/posts";

export async function generateMetadata({ params }: PageProps<"/writer/[id]">): Promise<Metadata> {
  return { title: (await getWriter((await params).id))?.name ?? "Not found" };
}

export default async function WriterPage({ params, searchParams }: PageProps<"/writer/[id]">) {
  const writer = await getWriter((await params).id);
  if (!writer) notFound();
  const page = pageNumber((await searchParams).page);
  const { stories, pages } = await listStories({ authorId: writer.id }, { page });
  return (
    <div className="wrap pt-10 md:pt-16">
      <header className="mb-16 flex flex-col gap-6 border-b border-line pb-12 md:flex-row md:items-center md:gap-8">
        <Avatar name={writer.name} image={writer.image} size={112} />
        <div>
          <h1 dir="auto" className="title text-[44px] md:text-[64px]">{writer.name}</h1>
          {writer.bio && <p dir="auto" className="mt-2 max-w-[60ch] whitespace-pre-line text-[17px]">{writer.bio}</p>}
        </div>
      </header>
      {stories.length > 0 ? <StoryList stories={stories} /> : <Empty title="No published stories yet" />}
      <Pages page={page} pages={pages} href={(n) => `/writer/${writer.id}?page=${n}`} />
    </div>
  );
}
