// Skeleton Loader Components for CareerPilot AI
// Used for loading states across heavy pages

const pulseClass = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/50";

/** SkeletonCard — for content cards */
export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
      <div className="flex justify-between">
        <div className={`h-12 w-12 rounded-xl ${pulseClass}`} />
        <div className={`h-6 w-24 rounded-full ${pulseClass}`} />
      </div>
      <div className="space-y-2">
        <div className={`h-5 w-3/4 ${pulseClass}`} />
        <div className={`h-4 w-1/2 ${pulseClass}`} />
      </div>
      <div className={`h-8 ${pulseClass}`} />
      <div className="flex gap-2 pt-1">
        <div className={`h-6 w-16 rounded-full ${pulseClass}`} />
        <div className={`h-6 w-20 rounded-full ${pulseClass}`} />
      </div>
    </div>
  );
}

/** SkeletonList — for list items */
export function SkeletonList({ count = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={`skel-list-${i}`}
          className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4"
        >
          <div className={`h-10 w-10 rounded-xl shrink-0 ${pulseClass}`} />
          <div className="flex-1 space-y-2">
            <div className={`h-4 w-2/3 ${pulseClass}`} />
            <div className={`h-3 w-1/2 ${pulseClass}`} />
          </div>
          <div className={`h-6 w-16 rounded-full ${pulseClass}`} />
        </div>
      ))}
    </div>
  );
}

/** SkeletonStats — for stat/metric cards (grid of 4 or count) */
export function SkeletonStats({ count = 4 }) {
  return (
    <div className={`grid gap-3 ${count <= 4 ? 'grid-cols-2 md:grid-cols-4' : count <= 6 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-7'}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={`skel-stat-${i}`}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className={`h-3 w-16 ${pulseClass}`} />
            <div className={`h-5 w-5 rounded-lg ${pulseClass}`} />
          </div>
          <div className={`h-8 w-20 ${pulseClass}`} />
          <div className={`h-3 w-24 ${pulseClass}`} />
        </div>
      ))}
    </div>
  );
}

/** SkeletonTable — for data tables */
export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="flex gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={`skel-th-${i}`} className={`h-4 flex-1 ${pulseClass}`} />
        ))}
      </div>
      {/* Rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={`skel-tr-${r}`} className="flex gap-4 px-4 py-3.5">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={`skel-td-${r}-${c}`}
                className={`h-4 flex-1 ${pulseClass}`}
                style={{ opacity: c === 0 ? 1 : 0.7 }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** SkeletonText — for text paragraphs */
export function SkeletonText({ lines = 4 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={`skel-txt-${i}`}
          className={`h-4 ${pulseClass}`}
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}
