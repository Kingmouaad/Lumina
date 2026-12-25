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
      <Image src={`/media/${story.coverKey}`} alt={story.coverAlt} fill sizes={sizes} preload={first} className="object-cover" />
    </div>
  );
}

/** "Main title: second line" is shown as two sizes. */
export function StoryTitle({ title }: { title: string }) {
  const [main, second] = splitTitle(title);
  return (
    <>
      {main}
      {second && <><span className="sr-only">: </span><span className="mt-[0.8em] block font-read text-[max(20px,0.27em)] font-normal leading-[1.15] tracking-[-0.015em]">{second}</span></>}
    </>
  );
}

export function StoryMeta({ story, topic = true }: { story: StoryCard; topic?: boolean }) {
  return (
    <p className="text-[15px]">
      {topic && <>{topicName(story.topic)}, </>}
      <Link href={`/writer/${story.author.id}`} dir="auto" className="font-semibold hover:underline">{story.author.name}</Link>
      <span className="mt-0.5 block opacity-80">{formatDate(story.publishedAt)}, {minutesToRead(story.words)} min read</span>
    </p>
  );
}

/** One story as a picture with its title under it. `tall` cuts the photo upright. */
export function StoryTile({ story, tall = false, topic, sizes }: { story: StoryCard; tall?: boolean; topic?: boolean; sizes: string }) {
  const lang = langOf(story.title);
  return (
    <article className="story-card">
      <CoverPhoto story={story} sizes={sizes} className={tall ? "aspect-[4/5]" : "aspect-[3/2]"} />
      <h2 dir="auto" lang={lang} className={`title mt-5 ${tall ? "text-[44px] md:text-[clamp(44px,4.2vw,72px)]" : "text-[44px] md:text-[clamp(48px,5.4vw,96px)]"}`}>
        <Link href={`/post/${story.id}`} className="story-link"><StoryTitle title={story.title} /></Link>
      </h2>
      <p dir="auto" lang={lang} className="my-4 line-clamp-3 max-w-[54ch] font-read text-[18px] leading-relaxed text-soft">{story.excerpt}</p>
      <StoryMeta story={story} topic={topic} />
    </article>
  );
}

/** Pairs of a wide and an upright picture. The sides change from one pair to the next. */
export function StoryWall({ stories, topic }: { stories: StoryCard[]; topic?: boolean }) {
  return (
    <div className="grid gap-x-6 gap-y-20 md:grid-cols-12 md:gap-y-32">
      {stories.map((story, i) => {
        const wide = i % 4 === 0 || i % 4 === 3;
        const place = ["md:col-span-7", "md:col-span-4 md:col-start-9 md:mt-40", "md:col-span-4", "md:col-span-7 md:col-start-6 md:mt-24"][i % 4];
        return (
          <div key={story.id} className={place}>
            <StoryTile story={story} tall={!wide} topic={topic} sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} />
          </div>
        );
      })}
    </div>
  );
}

/** Stories as lines of an index, for search and for one writer. */
export function StoryList({ stories, topic }: { stories: StoryCard[]; topic?: boolean }) {
  return (
    <div className="border-b border-ink">
      {stories.map((story) => (
        <article key={story.id} className="story-card grid items-start gap-x-8 gap-y-4 border-t border-ink py-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)_180px]">
          <h2 dir="auto" lang={langOf(story.title)} className="title text-[42px] md:text-[clamp(44px,4.6vw,76px)]">
            <Link href={`/post/${story.id}`} className="story-link"><StoryTitle title={story.title} /></Link>
          </h2>
          <div>
            <p dir="auto" className="mb-4 line-clamp-3 font-read text-[17px] leading-relaxed text-soft">{story.excerpt}</p>
            <StoryMeta story={story} topic={topic} />
          </div>
          <CoverPhoto story={story} sizes="180px" className="aspect-[4/5] max-md:hidden" />
        </article>
      ))}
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
      <h2 className="title text-[48px] md:text-[64px]">{title}</h2>
      {children && <div className="mt-3 text-[17px] text-soft">{children}</div>}
    </div>
  );
}
