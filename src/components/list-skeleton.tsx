export default function ListSkeleton() {
  return (
    <div className="wrap pt-14 md:pt-24" role="status">
      <span className="sr-only">Loading</span>
      <div className="skeleton h-16 w-2/3 max-w-xl md:h-24" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-16 grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_440px]">
          <div>
            <div className="skeleton h-10 w-4/5" />
            <div className="skeleton mt-4 h-20 max-w-xl" />
          </div>
          <div className="skeleton aspect-[3/2]" />
        </div>
      ))}
    </div>
  );
}
