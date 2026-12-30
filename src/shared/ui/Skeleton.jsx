export function Skeleton({ width = '100%', height = 16, radius = 6, style = {} }) {
  return (
    <div
      className="medora-skeleton"
      aria-hidden="true"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="medora-container" style={{ paddingBlock: 48, display: 'grid', gap: 24 }}>
      <Skeleton width={220} height={24} radius={999} />
      <Skeleton width="65%" height={42} radius={8} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
        <Skeleton height={160} radius={12} />
      </div>
    </div>
  );
}

export default Skeleton;
