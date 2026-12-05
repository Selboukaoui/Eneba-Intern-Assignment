export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-label="Loading games" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5" role="status">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="game-cover skeleton-shimmer" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="flex justify-between gap-3">
              <div className="h-3 w-1/4 rounded skeleton-shimmer" />
              <div className="h-3 w-1/3 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading games...</span>
    </div>
  )
}
