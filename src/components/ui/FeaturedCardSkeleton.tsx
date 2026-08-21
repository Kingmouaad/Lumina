export const FeaturedCardSkeleton = () => {
  return (
    <article className="flex flex-col md:flex-row overflow-hidden rounded-2xl border border-gray-200 bg-white">
      {/* Image placeholder — matches 45% width, taller min-height */}
      <div className="skeleton md:w-[45%] min-h-[300px] md:min-h-[400px]" />

      {/* Content side */}
      <div className="md:w-[55%] p-8 md:p-12 flex flex-col justify-center">
        {/* Category badge */}
        <div className="mb-5">
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>

        {/* Title lines — bigger to match the featured heading */}
        <div className="space-y-3 mb-5">
          <div className="skeleton h-8 w-full rounded" />
          <div className="skeleton h-8 w-4/5 rounded" />
        </div>

        {/* Content preview lines */}
        <div className="space-y-2.5 mb-8">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/5 rounded" />
        </div>

        {/* Author bar */}
        <div className="flex items-center mt-auto">
          <div className="skeleton w-10 h-10 rounded-full mr-3" />
          <div className="space-y-2">
            <div className="skeleton h-3.5 w-28 rounded" />
            <div className="skeleton h-3 w-36 rounded" />
          </div>
        </div>
      </div>
    </article>
  );
};
