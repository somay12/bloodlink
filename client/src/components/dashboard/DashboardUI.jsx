import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import { Skeleton } from '../ui/Loader.jsx';

const DashboardPageHeader = ({ eyebrow = 'BloodLink dashboard', title, description, action }) => (
  <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink dark:text-white sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
          {description}
        </p>
      )}
    </div>
    {action}
  </header>
);

const DashboardSkeleton = ({ cards = 3 }) => (
  <div aria-label="Loading dashboard data" className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: cards }, (_, index) => (
        <Skeleton key={index} className="h-28" />
      ))}
    </div>
    <Skeleton className="h-64" />
  </div>
);

const DashboardLinkButton = ({ to, children, variant = 'secondary' }) => (
  <Button as={Link} to={to} variant={variant} size="sm">
    {children}
  </Button>
);

export { DashboardPageHeader, DashboardSkeleton, DashboardLinkButton };
