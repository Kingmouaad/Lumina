import type { Metadata } from "next";
import Link from "next/link";
import { StoryActions } from "@/components/story-actions";
import { Empty } from "@/components/story";
import { formatDate, plural } from "@/lib/format";
import { topicName } from "@/lib/topics";
import { listOwnStories } from "@/server/posts";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Your stories" };

const TABS = [["all", "All"], ["published", "Published"], ["drafts", "Drafts"]] as const;

export default async function Dashboard({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const all = await listOwnStories(user.id);
  const { show = "all" } = await searchParams;
  const lists = { all, published: all.filter((story) => story.publishedAt), drafts: all.filter((story) => !story.publishedAt) };
  const stories = show === "published" || show === "drafts" ? lists[show] : all;

  return (
    <div className="wrap pt-10 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="title text-[48px] md:text-[80px]">Your stories</h1>
        <Link href="/write" className="btn btn-main">Write a story</Link>
      </div>
      <nav aria-label="Filter your stories" className="mt-8 flex gap-6 border-b border-line text-[17px]">
        {TABS.map(([key, label]) => (
          <Link
            key={key}
            href={key === "all" ? "/dashboard" : `/dashboard?show=${key}`}
            aria-current={stories === lists[key] ? "page" : undefined}
            className="-mb-px border-b-4 border-transparent py-3 hover:text-link aria-[current]:border-ink aria-[current]:font-medium"
          >
            {label} <span className="text-soft">{lists[key].length}</span>
          </Link>
        ))}
      </nav>
      {stories.length === 0 ? (
        <div className="pt-8">
          {show === "published" ? <Empty title="Nothing published yet">A draft goes online when you press Publish.</Empty>
            : show === "drafts" ? <Empty title="No drafts">A story is saved here as you write it.</Empty>
              : <Empty title="You have not written anything yet">Start with a title. Lumina saves the draft as you type.</Empty>}
        </div>
      ) : (
        <ul>
          {stories.map((story) => (
            <li key={story.id} data-topic={story.topic} className="grid gap-x-8 gap-y-3 border-b border-line py-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="flex min-w-0 gap-4">
                <span aria-hidden className="mt-1 size-7 flex-none rounded-se-full bg-field" />
                <div className="min-w-0">
                  <h2 dir="auto" className="title text-[26px] leading-[1.15]">
                    <Link href={story.publishedAt ? `/post/${story.id}` : `/write/${story.id}`} className="story-link">{story.title || "Untitled"}</Link>
                  </h2>
                  <p className="mt-1.5 text-[15px] text-soft">
                    {topicName(story.topic)}, {story.publishedAt
                      ? <>published {formatDate(story.publishedAt)}. {plural(story.views, "view")}, {plural(story._count.likes, "like")}, {plural(story._count.comments, "comment")}.</>
                      : <>draft, last changed {formatDate(story.updatedAt)}.</>}
                  </p>
                </div>
              </div>
              <StoryActions id={story.id} title={story.title || "Untitled"} published={story.publishedAt !== null} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
