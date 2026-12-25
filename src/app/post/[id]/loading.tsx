export default function Loading() {
  return (
    <div className="wrap pt-10 md:pt-20" role="status">
      <span className="sr-only">Loading the story</span>
      <div className="skeleton h-12 w-4/5 md:h-28" />
      <div className="skeleton mt-4 h-12 w-3/5 md:h-28" />
      <div className="skeleton photo mt-12 aspect-[4/3] md:aspect-[16/9]" />
    </div>
  );
}
