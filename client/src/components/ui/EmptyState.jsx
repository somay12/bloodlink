const EmptyState = ({
  title = 'Nothing here yet',
  description,
  action,
  className = '',
}) => (
  <div className={`rounded-2xl border border-dashed border-line bg-cream/60 px-6 py-10 text-center dark:border-aubergine-700 dark:bg-aubergine-900/60 ${className}`}>
    <div
      aria-hidden="true"
      className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-crimson-50 text-lg text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200"
    >
      ♥
    </div>
    <h2 className="font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{title}</h2>
    {description && <p className="mx-auto mt-2 max-w-md text-sm text-muted dark:text-aubergine-200">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
