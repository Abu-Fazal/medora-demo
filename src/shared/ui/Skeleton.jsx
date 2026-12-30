export function Skeleton({ width = '100%', height = 16, radius = 6, className = '', style = {} }) {
  return (
    <div
      className={`bg-stone-surface animate-pulse ${className}`}
      aria-hidden="true"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-medora mx-auto px-4 md:px-6 lg:px-page-x py-12 grid gap-6">
      <Skeleton width={220} height={24} radius={999} />
      <Skeleton width="65%" height={42} radius={8} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
      </div>
    </div>
  );
}

export default Skeleton;
