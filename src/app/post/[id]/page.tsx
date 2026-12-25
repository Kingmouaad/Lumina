import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/components/avatar";
import { Comments } from "@/components/comments";
import { LikeButton } from "@/components/like-button";
import { CoverPhoto, langOf, StoryTitle, StoryWall } from "@/components/story";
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
      <span className="reading-line" aria-hidden />
      {story.publishedAt ? <ViewCounter id={story.id} /> : (
        <p className="wrap flex flex-wrap items-center gap-x-4 py-3 text-[15px]">
          This is a draft. Only you can see it. <Link href={`/write/${story.id}`} className="link py-2">Keep writing</Link>
        </p>
      )}

      <article>
        <header className="wrap pb-8 pt-6 md:pb-12 md:pt-10" dir={langOf(story.title) === "ar" ? "rtl" : undefined}>
          <p className="mb-6 flex flex-wrap gap-x-6 text-[16px] md:mb-8">
            <Link href={`/stories/${story.topic}`} className="link font-semibold">{topicName(story.topic)}</Link>
            {story.publishedAt && <span dir="ltr">{formatDate(story.publishedAt)}</span>}
            <span dir="ltr">{minutesToRead(story.words)} min read</span>
          </p>
          <h1 dir="auto" lang={langOf(story.title)} className="title text-[clamp(64px,12vw,230px)] leading-[0.82]">
            <StoryTitle title={story.title || "Untitled"} />
          </h1>
        </header>

        {hasCover && (
          <figure>
            <CoverPhoto story={story} first sizes="100vw" className="opens aspect-[4/5] sm:aspect-[3/2] md:aspect-auto md:h-[92svh]" />
            {story.coverCaption && <figcaption dir="auto" className="wrap mt-3 text-[15px] text-soft">{story.coverCaption}</figcaption>}
          </figure>
        )}

        <div className="wrap grid gap-x-12 gap-y-10 pt-10 md:pt-24 lg:grid-cols-[minmax(0,3fr)_minmax(0,690px)_minmax(0,2fr)] lg:gap-x-6">
          <aside className="flex flex-wrap items-center justify-between gap-4 self-start lg:sticky lg:top-24 lg:flex-col lg:items-start">
            <Link href={`/writer/${author.id}`} className="flex items-center gap-3 font-medium hover:underline">
              <Avatar name={author.name} image={author.image} />
              <span dir="auto">{author.name}</span>
            </Link>
            {user?.id === author.id && <Link href={`/write/${story.id}`} className="link py-2.5">Edit</Link>}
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
        <section aria-labelledby="more" className="wrap mt-28 md:mt-40">
          <h2 id="more" className="title mb-10 border-t border-ink pt-5 text-[64px] md:mb-14 md:text-[clamp(80px,9vw,160px)]">More in {topicName(story.topic)}</h2>
          <StoryWall stories={more.stories} topic={false} />
        </section>
      )}
    </>
  );
}
