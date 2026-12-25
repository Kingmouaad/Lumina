import type { Metadata } from "next";
import Form from "next/form";
import { Empty, Pages, StoryList } from "@/components/story";
import { plural } from "@/lib/format";
import { MAX_SEARCH } from "@/lib/limits";
import { pageNumber } from "@/lib/page-number";
import { searchSchema } from "@/lib/schemas";
import { listStories } from "@/server/posts";

export const metadata: Metadata = { title: "Search" };

export default async function Search({ searchParams }: PageProps<"/search">) {
  const params = await searchParams;
  const q = searchSchema.safeParse(params.q ?? "").data ?? "";
  const page = pageNumber(params.page);
  const found = q ? await listStories({ q }, { page }) : null;
  return (
    <div className="wrap pt-10 md:pt-16">
      <h1 className="title text-[72px] md:text-[clamp(96px,11vw,200px)]">Search</h1>
      <Form action="/search" role="search" className="mt-6 flex max-w-2xl gap-2">
        <label htmlFor="q" className="sr-only">Words to look for</label>
        <input key={q} id="q" name="q" type="search" dir="auto" defaultValue={q} maxLength={MAX_SEARCH} placeholder="Couscous, Ghardaïa, a writer’s name" className="input" />
        <button className="btn btn-main">Search</button>
      </Form>
      {found && (
        <div className="pt-12">
          {found.total > 0 ? (
            <>
              <p role="status" className="mb-10 text-[17px] text-soft">{plural(found.total, "story", "stories")} with “<bdi>{q}</bdi>”</p>
              <StoryList stories={found.stories} />
            </>
          ) : (
            <Empty title="Nothing found">No story has “<bdi>{q}</bdi>” in its title, its text or its writer’s name. Try one word.</Empty>
          )}
          <Pages page={page} pages={found.pages} href={(n) => `/search?${new URLSearchParams({ q, page: String(n) })}`} />
        </div>
      )}
    </div>
  );
}
