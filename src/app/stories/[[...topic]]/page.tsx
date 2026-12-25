import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Pages, StoryWall } from "@/components/story";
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
      <header className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-10 pt-6 md:pb-14 md:pt-10">
        <h1 className="title text-[clamp(104px,25vw,460px)] leading-[0.78]">{topic ? topicName(topic) : "Stories"}</h1>
        <p className="text-[17px]">
          {plural(total, "story", "stories")}
          {topic && <Link href="/stories" className="link ms-5">See all topics</Link>}
        </p>
      </header>
      <div className="wrap">
        {stories.length > 0 ? (
          <StoryWall stories={stories} topic={!topic} />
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
