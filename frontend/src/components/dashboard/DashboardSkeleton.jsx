export default function DashboardSkeleton() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="h-28 bg-slate-900 border border-slate-800 rounded-2xl p-6" />

      {/* 6 KPI Cards Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 bg-slate-900 border border-slate-800 rounded-2xl p-4" />
        ))}
      </div>

      {/* Middle Grid (Readiness + Skill Gap) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
        <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
      </div>

      {/* Chart + Tasks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
        <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
      </div>

      {/* Bottom Grid (Jobs + Learning + Activity) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 bg-slate-900 border border-slate-800 rounded-2xl" />
        <div className="h-72 bg-slate-900 border border-slate-800 rounded-2xl" />
      </div>
    </div>
  );
}
