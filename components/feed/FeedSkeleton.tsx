export function FeedSkeleton() {
  return (
    <div className="space-y-5">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
              <div className="h-3 w-28 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            </div>
          </div>
          <div className="mt-6 h-4 w-full animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
          <div className="mt-3 h-4 w-3/4 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
          <div className="mt-6 flex gap-2">
            <div className="h-9 w-20 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-9 w-20 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-9 w-24 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
