export function SkeletonLine({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-stone-200 rounded ${className}`} />;
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-stone-100 border border-stone-200 rounded-lg ${className}`} />;
}

export function PageSkeleton({ variant = 'default' }: { variant?: 'default' | 'cards' | 'list' }) {
  if (variant === 'cards') {
    return (
      <div className="space-y-6">
        <div>
          <SkeletonLine className="h-7 w-48 mb-2" />
          <SkeletonLine className="h-4 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} className="h-44" />)}
        </div>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-6">
        <div>
          <SkeletonLine className="h-7 w-48 mb-2" />
          <SkeletonLine className="h-4 w-64" />
        </div>
        {[...Array(5)].map((_, i) => <SkeletonLine key={i} className="h-14" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <SkeletonLine className="h-7 w-64 mb-2" />
        <SkeletonLine className="h-4 w-80" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} className="h-28" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} className="h-64" />)}
      </div>
    </div>
  );
}
