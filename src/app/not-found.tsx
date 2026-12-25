import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap pt-14 md:pt-24">
      <h1 className="title text-[72px] md:text-[clamp(96px,13vw,240px)]">This page is not here</h1>
      <p className="mt-12 max-w-prose text-[17px]">The address may be wrong, or the writer took the story down.</p>
      <Link href="/" className="btn btn-main mt-8">Go to the home page</Link>
    </div>
  );
}
