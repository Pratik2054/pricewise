function Skel({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

function ProductCardSkeleton() {
  return (
    <div className="card-premium overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex gap-4">
        <Skel className="w-24 h-24 rounded-xl shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="flex gap-2">
            <Skel className="h-5 w-20 rounded-full" />
            <Skel className="h-5 w-16 rounded-full" />
          </div>
          <Skel className="h-5 w-full" />
          <Skel className="h-5 w-3/4" />
          <div className="flex gap-4">
            <Skel className="h-7 w-28" />
            <Skel className="h-7 w-20" />
          </div>
        </div>
      </div>

      {/* Sort bar */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex gap-2">
        {[80, 100, 120, 100].map((w, i) => (
          <Skel key={i} className="h-7 rounded-full" style={{ width: w }} />
        ))}
      </div>

      {/* Price rows */}
      <div className="p-5 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
            <div className="flex items-center gap-3">
              <Skel className="w-10 h-7 rounded-md" />
              <div className="space-y-1.5">
                <Skel className="h-4 w-24" />
                <Skel className="h-3 w-20" />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right space-y-1">
                <Skel className="h-6 w-20" />
                <Skel className="h-4 w-16" />
              </div>
              <Skel className="h-9 w-24 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SkeletonLoader({ count = 3 }) {
  return (
    <div className="space-y-4 page-enter">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
