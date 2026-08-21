export const CardSkeleton = () => {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white h-full">
      {/* Image placeholder */}
      <div className="skeleton h-48 md:h-[220px]" />

      <div className="p-6 flex flex-col flex-grow">
        {/* Category badge */}
        <div className="mb-4">
          <div className="skeleton h-4 w-16 rounded-full" />
        </div>

        {/* Title lines */}
        <div className="space-y-2 mb-3">
          <div className="skeleton h-5 w-full rounded" />
          <div className="skeleton h-5 w-3/4 rounded" />
        </div>

        {/* Content preview lines */}
        <div className="space-y-2 mb-6 flex-grow">
          <div className="skeleton h-3.5 w-full rounded" />
          <div className="skeleton h-3.5 w-full rounded" />
          <div className="skeleton h-3.5 w-2/3 rounded" />
        </div>

        {/* Author bar */}
        <div className="flex items-center mt-auto pt-2">
          <div className="skeleton w-8 h-8 rounded-full mr-3" />
          <div className="flex-grow flex justify-between items-center">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
        </div>
      </div>
    </article>
  );
};
