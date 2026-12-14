const Skeleton = ({ className = '', ...props }) => (
  <div
    aria-hidden="true"
    className={`skeleton-shimmer rounded-xl ${className}`}
    {...props}
  />
);

const SkeletonText = ({ lines = 3, className = '' }) => (
  <div aria-hidden="true" className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }, (_, index) => (
      <Skeleton
        key={index}
        className={`h-4 ${index === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'}`}
      />
    ))}
  </div>
);

const SkeletonCard = ({ className = '' }) => (
  <div aria-hidden="true" className={`surface-card space-y-4 p-5 sm:p-6 ${className}`}>
    <div className="flex items-start justify-between gap-3">
      <Skeleton className="h-14 w-14 rounded-full" />
      <Skeleton className="h-7 w-24 rounded-full" />
    </div>
    <Skeleton className="h-6 w-2/3" />
    <Skeleton className="h-4 w-1/2" />
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="mt-2 h-11 w-full rounded-xl" />
  </div>
);

export { Skeleton, SkeletonCard, SkeletonText };
export default Skeleton;
