const BloodGroupBadge = ({ group, className = '', ...props }) => (
  <span
    aria-label={`Blood group ${group}`}
    className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-crimson-600/20 bg-crimson-50 px-2 font-semibold text-crimson-700 dark:border-red-300/20 dark:bg-crimson-700/25 dark:text-red-200 ${className}`}
    {...props}
  >
    {group}
  </span>
);

export default BloodGroupBadge;
