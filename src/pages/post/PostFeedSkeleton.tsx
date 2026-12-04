export default function PostFeedSkeleton({ count }: { count: number }) {
  return (
    <div aria-hidden="true" className="space-y-4 skeleton-pulse">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="post-card">
          <div className="media-row">
            <div className="size-10 rounded-full bg-accent-muted" />
            <div className="space-y-1.5">
              <div className="h-3 w-24 skeleton-line" />
              <div className="h-2.5 w-16 skeleton-line" />
            </div>
          </div>
          <div className="post-card-content">
            <div className="h-5 w-2/3 skeleton-line" />
            <div className="h-3 w-full skeleton-line" />
            <div className="h-3 w-5/6 skeleton-line" />
            <div className="flex gap-1.5">
              <span className="h-5 w-12 rounded-full bg-accent-muted" />
              <span className="h-5 w-14 rounded-full bg-accent-muted" />
            </div>
          </div>
          <div className="post-card-footer">
            <span className="h-3 w-32 skeleton-line" />
            <span className="h-9 w-28 rounded-md bg-accent-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}
