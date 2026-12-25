"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="wrap pt-14 md:pt-24" role="alert">
      <h1 className="title text-[48px] md:text-[96px]">Something went wrong</h1>
      <p className="mt-4 max-w-prose text-[17px]">Lumina could not load this page. Your saved stories are safe.</p>
      <button type="button" onClick={retry} className="btn btn-main mt-8">Try again</button>
    </div>
  );
}
