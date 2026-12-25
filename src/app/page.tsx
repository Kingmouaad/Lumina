import Link from "next/link";
import { CoverPhoto, Empty, langOf, StoryMeta, StoryTitle, StoryWall } from "@/components/story";
import { SHORT } from "@/lib/limits";
import { TOPICS, topicName } from "@/lib/topics";
import { listStories } from "@/server/posts";

export default async function Home() {
  const { stories, total } = await listStories({}, { size: 16 });
  const lead = stories.find((story) => story.words >= SHORT) ?? stories[0];
  if (!lead) {
    return (
      <div className="wrap pt-16">
        <h1 className="sr-only">Lumina</h1>
        <Empty title="No stories yet"><Link href="/write" className="link">Write the first one</Link></Empty>
      </div>
    );
  }
  const rest = stories.filter((story) => story !== lead);
  const [second, ...long] = rest.filter((story) => story.words >= SHORT);
  const short = rest.filter((story) => story.words < SHORT);

  return (
    <>
      <h1 className="sr-only">Lumina</h1>

      {/* The newest long story. Its photo opens like a window and runs off the page. */}
      <article className="story-card overflow-hidden pt-5 md:pt-8">
        <div className="wrap">
          <h2 dir="auto" lang={langOf(lead.title)} className="title text-[clamp(72px,14.6vw,280px)] leading-[0.8]">
            <Link href={`/post/${lead.id}`}><StoryTitle title={lead.title} /></Link>
          </h2>
        </div>
        <div className="mt-7 grid gap-x-6 gap-y-7 md:mt-10 md:grid-cols-12">
          <div className="px-5 md:col-span-3 md:pe-0 md:ps-[max(2rem,calc(50vw-808px))]">
            <p dir="auto" className="mb-5 line-clamp-6 font-read text-[18px] leading-relaxed">{lead.excerpt}</p>
            <StoryMeta story={lead} />
          </div>
          <CoverPhoto story={lead} first sizes="(min-width: 768px) 75vw, 100vw" className="opens aspect-[4/5] sm:aspect-[3/2] md:col-span-9" />
        </div>
      </article>

      {/* The second one fills the screen, in the dark. */}
      {second && (
        <article className="story-card night relative mt-24 md:mt-40">
          <CoverPhoto story={second} sizes="100vw" className="widens h-[88svh] min-h-[560px] bg-ink" />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/55 to-transparent pb-8 pt-40 md:pb-12">
            <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
              <h2 dir="auto" lang={langOf(second.title)} className="title max-w-[14ch] text-[clamp(56px,9.4vw,170px)] leading-[0.84]">
                <Link href={`/post/${second.id}`} className="story-link"><StoryTitle title={second.title} /></Link>
              </h2>
              <StoryMeta story={second} />
            </div>
          </div>
        </article>
      )}

      {long.length > 0 && <section aria-label="More stories" className="wrap mt-24 md:mt-40"><StoryWall stories={long} /></section>}

      {/* Five words, each with the photo of its newest story. */}
      <section className="night topics mt-28 md:mt-44">
        <div className="wrap relative py-14 md:py-20">
          <h2 className="mb-6 text-[17px] font-semibold md:mb-8">Read by topic</h2>
          <ul>
            {TOPICS.map(({ slug, name }) => {
              const newest = stories.find((story) => story.topic === slug && story.coverKey);
              return (
                <li key={slug}>
                  <Link href={`/stories/${slug}`} className="title block w-fit pe-[0.3em] text-[clamp(88px,15vw,270px)] leading-[0.86]">{name}</Link>
                  <div aria-hidden className="peek pointer-events-none absolute inset-y-20 end-8 w-[38%] max-md:hidden">
                    {newest && <CoverPhoto story={{ ...newest, coverAlt: "" }} sizes="38vw" className="h-full" />}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Short ones are read right here, in full. */}
      {short.length > 0 && (
        <section aria-labelledby="short" className="mt-24 md:mt-40">
          <h2 id="short" className="wrap title mb-8 text-[64px] md:mb-12 md:text-[clamp(80px,9vw,160px)]">Short reads</h2>
          <ul tabIndex={0} aria-labelledby="short" className="flex snap-x gap-5 overflow-x-auto scroll-ps-5 px-5 pb-6 md:gap-6 md:scroll-ps-8 md:px-8">
            {short.map((story) => (
              <li key={story.id} className="story-card w-[min(78vw,360px)] flex-none snap-start">
                <CoverPhoto story={story} sizes="360px" className="aspect-[4/5]" />
                <h3 dir="auto" lang={langOf(story.title)} className="title mt-4 text-[42px]">
                  <Link href={`/post/${story.id}`} className="story-link">{story.title}</Link>
                </h3>
                <p dir="auto" className="mb-3 mt-3 font-read text-[17px] leading-relaxed">{story.excerpt}</p>
                <p className="text-[15px] text-soft">{topicName(story.topic)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {total > stories.length && <div className="wrap mt-12"><Link href="/stories?page=2" className="btn btn-line">Older stories</Link></div>}
    </>
  );
}
