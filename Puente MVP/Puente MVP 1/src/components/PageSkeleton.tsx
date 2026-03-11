export function SkeletonLine({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} />;
}

export function PageSkeleton({ variant = 'default' }: { variant?: 'default' | 'cards' | 'list' }) {
  if (variant === 'cards') {
    return (
      <div className="space-y-6">
        <div>
          <SkeletonLine className="h-8 w-48 mb-2" />
          <SkeletonLine className="h-4 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} className="h-48" />)}
        </div>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-6">
        <div>
          <SkeletonLine className="h-8 w-48 mb-2" />
          <SkeletonLine className="h-4 w-64" />
        </div>
        {[...Array(5)].map((_, i) => <SkeletonLine key={i} className="h-16" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <SkeletonLine className="h-8 w-64 mb-2" />
        <SkeletonLine className="h-4 w-80" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} className="h-32" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} className="h-72" />)}
      </div>
    </div>
  );
}
