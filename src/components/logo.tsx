import Link from "next/link";

/** "Lumina" is Latin for lights, and for windows. An arched window and the light it throws on the floor: an L. */
export function Mark({ className = "", light = "var(--light)" }: { className?: string; light?: string }) {
  return (
    <svg viewBox="0 0 58 60" className={className} aria-hidden>
      <path d="M0 38V12a12 12 0 0 1 24 0v26z" fill="currentColor" />
      <path d="M0 38h24l34 22H20z" fill={light} />
    </svg>
  );
}

export const Logo = () => (
  <Link href="/" className="flex min-h-11 items-center gap-2 font-title text-[38px] font-medium leading-none tracking-[-0.02em]">
    <Mark className="h-[30px]" />
    Lumina
  </Link>
);
