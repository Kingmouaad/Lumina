import Image from "next/image";
import Link from "next/link";
import { formatDate, splitTitle } from "@/lib/format";
import { minutesToRead } from "@/lib/markup";
import { topicName } from "@/lib/topics";
import type { StoryCard } from "@/lib/types";

/** Screen readers pick the right voice when they know the language. */
export const langOf = (text: string) => (/^\P{L}*\p{Script=Arabic}/u.test(text) ? "ar" : undefined);

export function CoverPhoto({
  story,
  sizes,
  className = "",
  first = false,
}: {
  story: Pick<StoryCard, "coverKey" | "coverAlt">;
  sizes: string;
  className?: string;
  first?: boolean;
}) {
  if (!story.coverKey) return null;
  return (
    <div className={`photo ${className}`}>
      <Image src={`/media/${story.coverKey}`} alt={story.coverAlt} fill sizes={sizes} preload={first} className={`object-cover ${first ? "lights-up" : ""}`} />
    </div>
  );
}

/** "Main title: second line" is shown as two sizes. */
export function StoryTitle({ title }: { title: string }) {
  const [main, second] = splitTitle(title);
  return (
    <>
      {main}
      {second && <><span className="sr-only">: </span><span className="mt-[0.3em] block text-[0.5em] leading-[1.15]">{second}</span></>}
    </>
  );
}

export function StoryMeta({ story, topic = true }: { story: StoryCard; topic?: boolean }) {
  return (
    <p className="text-[15px]">
      {topic && <>{topicName(story.topic)}, </>}
      <Link href={`/writer/${story.author.id}`} dir="auto" className="font-medium hover:underline">{story.author.name}</Link>
      <span className="mt-0.5 block opacity-80">{formatDate(story.publishedAt)}, {minutesToRead(story.words)} min read</span>
    </p>
  );
}

/** One story in a list: the title leads, the photo follows. */
export function StoryRow({ story, topic = true }: { story: StoryCard; topic?: boolean }) {
  const lang = langOf(story.title);
  return (
    <article data-topic={story.topic} className="grid items-start gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,440px)]">
      <div>
        <h2 dir="auto" lang={lang} className="title text-[36px] md:text-[48px]">
          <Link href={`/post/${story.id}`} className="story-link"><StoryTitle title={story.title} /></Link>
        </h2>
        <p dir="auto" lang={lang} className="my-4 line-clamp-3 max-w-[62ch] font-read text-[17px] font-normal leading-relaxed text-soft">{story.excerpt}</p>
        <StoryMeta story={story} topic={topic} />
      </div>
      <CoverPhoto story={story} sizes="(min-width: 1024px) 440px, (min-width: 768px) 40vw, 100vw" className="photo-small aspect-[3/2] max-md:order-first" />
    </article>
  );
}

export function StoryList({ stories, topic }: { stories: StoryCard[]; topic?: boolean }) {
  return (
    <div className="grid gap-16 md:gap-20">
      {stories.map((story) => <StoryRow key={story.id} story={story} topic={topic} />)}
    </div>
  );
}

export function Pages({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-16 flex items-center gap-4">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-line">Newer</Link>}
      <span className="text-soft">Page {page} of {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="btn btn-line">Older</Link>}
    </nav>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-xl py-6">
      <h2 className="title text-[34px]">{title}</h2>
      {children && <div className="mt-3 text-[17px] text-soft">{children}</div>}
    </div>
  );
}
