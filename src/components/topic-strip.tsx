"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOPICS } from "@/lib/topics";

/** The day in five skies. When the page below has the same colour, its cell runs into the page like a tab. */
export function TopicStrip() {
  const pathname = usePathname();
  // The writing page has its own row of topics, to choose from.
  if (pathname.startsWith("/write")) return null;
  return (
    <nav aria-label="Topics" className="grid grid-cols-5">
      {TOPICS.map(({ slug, name }) => (
        <Link
          key={slug}
          href={`/stories/${slug}`}
          data-topic={slug}
          aria-current={pathname === `/stories/${slug}` ? "page" : undefined}
          className="field flex min-h-12 items-center justify-center text-[15px] font-medium hover:underline hover:underline-offset-4 focus-visible:-outline-offset-4 aria-[current]:underline aria-[current]:underline-offset-4"
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
