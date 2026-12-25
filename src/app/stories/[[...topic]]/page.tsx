import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Pages, StoryList } from "@/components/story";
import { plural } from "@/lib/format";
import { isTopic, topicName } from "@/lib/topics";
import { pageNumber } from "@/lib/page-number";
import { listStories } from "@/server/posts";

type Props = PageProps<"/stories/[[...topic]]">;

/** undefined means all topics. */
async function readTopic({ params }: Props) {
  const [topic, ...more] = (await params).topic ?? [];
  if (more.length > 0 || (topic !== undefined && !isTopic(topic))) notFound();
  return topic as Parameters<typeof topicName>[0] | undefined;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const topic = await readTopic(props);
  return { title: topic ? topicName(topic) : "All stories" };
}

export default async function Stories(props: Props) {
  const topic = await readTopic(props);
  const page = pageNumber((await props.searchParams).page);
  const { stories, total, pages } = await listStories({ topic }, { page });
  return (
    <>
      <header data-topic={topic} className={topic ? "field" : "border-b border-line"}>
        <div className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-8 pt-10 md:pb-12 md:pt-20">
          <h1 className="title text-[clamp(64px,13vw,200px)] leading-[0.9]">{topic ? topicName(topic) : "All stories"}</h1>
          <p className="pb-2 text-[17px]">
            {plural(total, "story", "stories")}
            {topic && <Link href="/stories" className="ms-5 underline underline-offset-4">See all topics</Link>}
          </p>
        </div>
      </header>
      <div className="wrap pt-14 md:pt-20">
        {stories.length > 0 ? (
          <StoryList stories={stories} topic={!topic} />
        ) : (
          <Empty title={page > 1 ? "Nothing on this page" : "No stories here yet"}>
            <Link href={page > 1 ? (topic ? `/stories/${topic}` : "/stories") : "/write"} className="link">{page > 1 ? "Go to the first page" : "Write one"}</Link>
          </Empty>
        )}
        <Pages page={page} pages={pages} href={(n) => `/stories${topic ? `/${topic}` : ""}?page=${n}`} />
      </div>
    </>
  );
}
