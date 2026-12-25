/** The plain pages: about, help and the rules. */
export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wrap pt-10 md:pt-16">
      <h1 className="title text-[48px] md:text-[96px]">{title}</h1>
      <div className="story mt-10 max-w-[690px] md:mt-14 [&>p:first-child]:text-[1.1em]">{children}</div>
    </div>
  );
}
