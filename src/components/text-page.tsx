/** The plain pages: about, help and the rules. */
export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wrap pt-10 md:pt-16">
      <h1 className="title text-[72px] md:text-[clamp(96px,13vw,240px)]">{title}</h1>
      <div className="story mt-10 max-w-[690px] md:mt-14 story-plain">{children}</div>
    </div>
  );
}
