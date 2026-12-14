import { HeartPulse } from 'lucide-react';

const EmptyState = ({
  title = 'Nothing here yet',
  description,
  action,
  imageSrc,
  icon: Icon = HeartPulse,
  className = '',
}) => (
  <div className={`rounded-2xl border border-dashed border-line bg-gradient-to-br from-white to-cream/70 px-6 py-10 text-center dark:border-aubergine-700 dark:from-aubergine-900 dark:to-aubergine-900/60 ${className}`}>
    {imageSrc ? (
      <img src={imageSrc} alt="" aria-hidden="true" width="120" height="96" loading="lazy" className="mx-auto mb-4 h-24 w-28 object-contain" />
    ) : (
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-700 ring-1 ring-crimson-700/10 dark:bg-crimson-900/50 dark:text-crimson-200"
      >
        <Icon className="h-7 w-7" strokeWidth={1.6} />
      </div>
    )}
    <h2 className="font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{title}</h2>
    {description && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted dark:text-aubergine-200">{description}</p>}
    {action && <div className="mt-6 flex justify-center gap-3">{action}</div>}
  </div>
);

export default EmptyState;
