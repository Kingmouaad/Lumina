"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOPICS } from "@/lib/topics";

export function TopicNav({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  // The writing page has its own row of topics, to choose from.
  if (pathname.startsWith("/write")) return null;
  return (
    <nav aria-label="Topics" className={`flex justify-between ${className}`}>
      {TOPICS.map(({ slug, name }) => (
        <Link
          key={slug}
          href={`/stories/${slug}`}
          aria-current={pathname === `/stories/${slug}` ? "page" : undefined}
          className="flex min-h-11 items-center px-2 text-[15px] font-semibold decoration-light decoration-[3px] underline-offset-[7px] hover:underline aria-[current]:underline md:px-3.5"
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
