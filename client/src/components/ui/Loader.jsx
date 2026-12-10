const Loader = ({ label = 'Loading', className = '' }) => (
  <span
    role="status"
    aria-label={label}
    className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
  />
);

const Skeleton = ({ className = '', ...props }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-xl bg-cream dark:bg-aubergine-800 ${className}`}
    {...props}
  />
);

export { Loader, Skeleton };
