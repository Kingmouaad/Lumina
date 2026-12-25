import Link from "next/link";
import { CoverPhoto, Empty, langOf, StoryMeta, StoryRow, StoryTitle } from "@/components/story";
import { SHORT } from "@/lib/limits";
import { topicName } from "@/lib/topics";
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
  const [second, third, ...long] = rest.filter((story) => story.words >= SHORT);
  const short = rest.filter((story) => story.words < SHORT);

  return (
    <>
      <h1 className="sr-only">Lumina</h1>

      {/* The newest long story, under its own sky. The photo hangs out of it. */}
      <article data-topic={lead.topic} className="field lg:mb-28">
        <div className="wrap grid gap-x-12 gap-y-8 pt-8 md:pt-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
          <div className="lg:pb-16">
            <h2 dir="auto" lang={langOf(lead.title)} className="title text-[clamp(46px,6.6vw,104px)]">
              <Link href={`/post/${lead.id}`} className="story-link"><StoryTitle title={lead.title} /></Link>
            </h2>
            <p dir="auto" className="my-6 line-clamp-4 max-w-[46ch] font-read text-[18px] font-normal leading-relaxed md:text-[20px]">{lead.excerpt}</p>
            <StoryMeta story={lead} topic={false} />
          </div>
          <CoverPhoto story={lead} first sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[4/3] max-lg:-mx-5 max-md:rounded-se-none md:max-lg:-mx-10 lg:-mb-20 lg:-me-10 lg:aspect-auto lg:min-h-[560px]" />
        </div>
      </article>

      <div className="wrap">
        {second && (
          <section className="grid gap-x-14 gap-y-16 pt-16 lg:grid-cols-12 lg:pt-10">
            <article data-topic={second.topic} className="lg:col-span-7">
              <CoverPhoto story={second} sizes="(min-width: 1024px) 60vw, 100vw" className="aspect-[4/3]" />
              <div className="field relative -mt-16 me-8 px-6 pb-7 pt-6 md:-mt-28 md:me-24 md:px-9 md:pb-9 md:pt-8">
                <h2 dir="auto" lang={langOf(second.title)} className="title text-[38px] md:text-[56px]">
                  <Link href={`/post/${second.id}`} className="story-link"><StoryTitle title={second.title} /></Link>
                </h2>
                <div className="mt-5"><StoryMeta story={second} /></div>
              </div>
            </article>
            {third && (
              <article data-topic={third.topic} className="lg:col-span-5 lg:pt-24">
                <h2 dir="auto" lang={langOf(third.title)} className="title text-[38px] md:text-[56px]">
                  <Link href={`/post/${third.id}`} className="story-link"><StoryTitle title={third.title} /></Link>
                </h2>
                <p dir="auto" className="my-5 line-clamp-5 font-read text-[18px] font-normal leading-relaxed text-soft">{third.excerpt}</p>
                <StoryMeta story={third} />
                <CoverPhoto story={third} sizes="(min-width: 1024px) 40vw, 100vw" className="mt-8 aspect-[3/2]" />
              </article>
            )}
          </section>
        )}

        {long.length > 0 && (
          <section className="mt-24 grid gap-16 md:mt-32 md:gap-20">
            {long.map((story) => <StoryRow key={story.id} story={story} />)}
          </section>
        )}

        {/* Short ones are read right here, in full. */}
        {short.length > 0 && (
          <section className="mt-24 md:mt-32">
            <h2 className="title mb-10 text-[44px] md:text-[64px]">Short reads</h2>
            <div className="gap-x-14 md:columns-2 xl:columns-3">
              {short.map((story, i) => (
                <article key={story.id} data-topic={story.topic} className="mb-14 break-inside-avoid">
                  {i % 3 === 0 && <CoverPhoto story={story} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" className="photo-small mb-5 aspect-[4/3]" />}
                  <h3 dir="auto" lang={langOf(story.title)} className="title text-[30px]">
                    <Link href={`/post/${story.id}`} className="story-link">{story.title}</Link>
                  </h3>
                  <p dir="auto" className="mb-3 mt-2 font-read text-[18px] font-normal leading-relaxed">{story.excerpt}</p>
                  <p className="text-[15px] text-soft">{topicName(story.topic)}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {total > stories.length && <Link href="/stories?page=2" className="btn btn-line mt-6">Older stories</Link>}
      </div>
    </>
  );
}
