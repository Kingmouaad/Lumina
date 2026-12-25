import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap pt-14 md:pt-24">
      <h1 className="title text-[48px] md:text-[96px]">This page is not here</h1>
      <p className="mt-4 max-w-prose text-[17px]">The address may be wrong, or the writer took the story down.</p>
      <Link href="/" className="btn btn-main mt-8">Go to the home page</Link>
    </div>
  );
}
