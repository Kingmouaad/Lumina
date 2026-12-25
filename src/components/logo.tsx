import Link from "next/link";

export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="8 6 48 50" className={className} aria-hidden>
      <path d="M8 6h13v37h35v13H8z" fill="currentColor" />
      <path d="M26 38V6a30 32 0 0 1 30 32z" fill="var(--sun)" />
    </svg>
  );
}

export const Logo = () => (
  <Link href="/" className="flex min-h-11 items-center gap-2.5 font-title text-[30px] leading-none">
    <Mark className="h-7" />
    Lumina
  </Link>
);
