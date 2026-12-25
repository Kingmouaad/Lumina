import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/components/avatar";
import { Comments } from "@/components/comments";
import { LikeButton } from "@/components/like-button";
import { CoverPhoto, langOf, StoryRow, StoryTitle } from "@/components/story";
import { StoryBody } from "@/components/story-body";
import { ViewCounter } from "@/components/view-counter";
import { formatDate } from "@/lib/format";
import { SHORT } from "@/lib/limits";
import { minutesToRead, plainText } from "@/lib/markup";
import { idSchema } from "@/lib/schemas";
import { topicName } from "@/lib/topics";
import { listComments } from "@/server/comments";
import { getStory, listStories } from "@/server/posts";
import { getUser } from "@/server/session";

/** One lookup for the page and its metadata. */
const load = cache(async (id: string) => (idSchema.safeParse(id).success ? getStory(id, (await getUser())?.id) : null));

export async function generateMetadata({ params }: PageProps<"/post/[id]">): Promise<Metadata> {
  const story = await load((await params).id);
  if (!story) return { title: "Story not found" };
  const title = story.title || "Untitled";
  const description = plainText(story.body).slice(0, 160);
  return {
    title,
    description,
    robots: story.publishedAt ? undefined : { index: false },
    openGraph: { type: "article", title, description, images: story.coverKey ? [`/media/${story.coverKey}`] : undefined },
  };
}

export default async function StoryPage({ params }: PageProps<"/post/[id]">) {
  const story = await load((await params).id);
  if (!story) notFound();
  const user = await getUser();
  const [comments, more] = await Promise.all([
    listComments(story.id, user?.id),
    listStories({ topic: story.topic, not: story.id }, { size: 2 }),
  ]);
  const { author } = story;
  const like = { kind: "story", id: story.id, liked: story.liked, count: story.likeCount, signedIn: user !== null, returnTo: `/post/${story.id}` } as const;
  const hasCover = story.coverKey !== null;

  return (
    <>
      <span className="reading-sun" aria-hidden />
      {story.publishedAt ? <ViewCounter id={story.id} /> : (
        <p className="wrap flex flex-wrap items-center gap-x-4 py-3 text-[15px]">
          This is a draft. Only you can see it. <Link href={`/write/${story.id}`} className="link py-2">Keep writing</Link>
        </p>
      )}

      <article data-topic={story.topic}>
        <header className={`field ${hasCover ? "pb-24 md:pb-56" : "pb-12 md:pb-20"}`}>
          <div className="wrap pt-10 md:pt-20" dir={langOf(story.title) === "ar" ? "rtl" : undefined}>
            <h1 dir="auto" lang={langOf(story.title)} className="title max-w-[17ch] text-[clamp(44px,8.2vw,128px)]">
              <StoryTitle title={story.title || "Untitled"} />
            </h1>
            <p className="mt-7 text-[16px] md:mt-10">
              <Link href={`/stories/${story.topic}`} className="underline underline-offset-4">{topicName(story.topic)}</Link>
              {story.publishedAt && <>, {formatDate(story.publishedAt)}</>}, {minutesToRead(story.words)} min read
            </p>
          </div>
        </header>

        {hasCover && (
          <figure className="mx-auto -mt-16 w-full max-w-[1360px] md:-mt-44 md:px-10">
            <CoverPhoto story={story} first sizes="(min-width: 1360px) 1280px, 100vw" className="aspect-[4/3] md:aspect-[16/9]" />
            {story.coverCaption && <figcaption dir="auto" className="mt-3 text-[15px] text-soft max-md:px-5">{story.coverCaption}</figcaption>}
          </figure>
        )}

        <div className="wrap grid gap-x-12 gap-y-10 pt-10 md:pt-16 lg:grid-cols-[180px_minmax(0,690px)] lg:gap-x-24">
          <aside className="flex flex-wrap items-center justify-between gap-4 self-start lg:sticky lg:top-10 lg:flex-col lg:items-start">
            <Link href={`/writer/${author.id}`} className="flex items-center gap-3 font-medium hover:underline">
              <Avatar name={author.name} image={author.image} />
              <span dir="auto">{author.name}</span>
            </Link>
            <div className="flex items-center gap-5">
              <LikeButton {...like} />
              {user?.id === author.id && <Link href={`/write/${story.id}`} className="link py-2.5">Edit</Link>}
            </div>
          </aside>

          <div>
            <StoryBody body={story.body} photos={story.photos} short={story.words < SHORT} />
            <footer className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-6">
              <LikeButton {...like} />
              {author.bio && <p className="min-w-0 flex-1 basis-72 text-[15px] text-soft"><Link href={`/writer/${author.id}`} className="font-medium text-ink hover:underline"><bdi>{author.name}</bdi></Link>. <bdi>{author.bio}</bdi></p>}
            </footer>
            {story.publishedAt && <Comments postId={story.id} comments={comments} user={user && { id: user.id }} />}
          </div>
        </div>
      </article>

      {more.stories.length > 0 && (
        <section className="wrap mt-24 md:mt-32">
          <h2 className="mb-10 border-t border-line pt-6 text-[17px] font-medium">More in {topicName(story.topic)}</h2>
          <div className="grid gap-16">
            {more.stories.map((other) => <StoryRow key={other.id} story={other} topic={false} />)}
          </div>
        </section>
      )}
    </>
  );
}
