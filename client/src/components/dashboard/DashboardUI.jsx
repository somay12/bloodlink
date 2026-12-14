import { useId } from 'react';
import {
  CheckCircle2, CircleDot, CircleX, Clock3, HandHeart, Hourglass, ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import Card from '../ui/Card.jsx';
import BaseEmptyState from '../ui/EmptyState.jsx';
import { Skeleton } from '../ui/Loader.jsx';

const PageHeader = ({ eyebrow = 'BloodLink dashboard', title, description, action }) => (
  <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-crimson-300">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight tracking-normal text-ink dark:text-aubergine-50 sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
          {description}
        </p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </header>
);

const DashboardPageHeader = PageHeader;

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

const StatCard = ({ label, value, detail, trend, icon, className = '' }) => (
  <Card interactive className={`relative min-w-0 overflow-hidden p-5 sm:p-6 ${className}`}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted dark:text-aubergine-200">{label}</p>
        <p className="mt-3 break-words font-serif text-2xl font-semibold leading-tight tabular-nums text-ink dark:text-aubergine-50 sm:text-3xl">
          {value}
        </p>
        {(trend || detail) && (
          <p className="mt-2 text-xs leading-5 text-muted dark:text-aubergine-200">{trend || detail}</p>
        )}
      </div>
      {icon && (
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-800 ring-1 ring-gold/20 dark:bg-crimson-900/50 dark:text-crimson-200 dark:ring-gold-dark/20"
        >
          {typeof icon === 'string' ? <span className="font-serif text-lg">{icon}</span> : icon}
        </span>
      )}
    </div>
  </Card>
);

const SectionCard = ({ title, action, children, className = '', contentClassName = '' }) => (
  <Card className={className}>
    {(title || action) && (
      <div className="flex flex-wrap items-start justify-between gap-3">
        {title && (
          <h2 className="font-serif text-xl font-semibold text-ink dark:text-aubergine-50 sm:text-2xl">
            {title}
          </h2>
        )}
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    <div className={`${title || action ? 'mt-4' : ''} ${contentClassName}`}>{children}</div>
  </Card>
);

const statusIcons = {
  open: CircleDot,
  fulfilled: CheckCircle2,
  closed: CircleX,
  pending: Clock3,
  approved: CheckCircle2,
  accepted: CheckCircle2,
  rejected: CircleX,
  declined: CircleX,
  completed: ShieldCheck,
  normal: HandHeart,
  urgent: Hourglass,
  critical: CircleDot,
};

const statusVariants = {
  approved: 'accepted',
  rejected: 'declined',
};

const StatusBadge = ({ status = 'normal', label, className = '' }) => {
  const variant = statusVariants[status] || status;
  const Icon = statusIcons[status] || CircleDot;
  return (
    <Badge variant={variant} className={`gap-1.5 ${className}`}>
      <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
      {label || status}
    </Badge>
  );
};

const InitialAvatar = ({ name = '', className = '', label }) => {
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0] || '').join('').toUpperCase() || 'U';
  return (
    <span
      role="img"
      aria-label={label || name || 'User'}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-cream font-semibold text-crimson-800 dark:border-gold-dark/50 dark:bg-aubergine-800 dark:text-gold-dark ${className}`}
    >
      {initials}
    </span>
  );
};

const DashboardEmptyState = ({
  imageSrc = '/images/step-donate.svg',
  className = '',
  ...props
}) => (
  <BaseEmptyState
    imageSrc={imageSrc}
    className={`surface-card border-dashed bg-ivory/70 dark:bg-aubergine-900/70 ${className}`}
    {...props}
  />
);

const DashboardToolbar = ({ children, count, countLabel = 'results', className = '' }) => (
  <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/80 p-3 shadow-warm dark:border-aubergine-700 dark:bg-aubergine-900/80 sm:px-4 ${className}`}>
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
    {count !== undefined && (
      <p className="shrink-0 text-xs font-medium text-muted dark:text-aubergine-200" aria-live="polite">
        <span className="tabular-nums font-semibold text-ink dark:text-aubergine-50">{count}</span> {countLabel}
      </p>
    )}
  </div>
);

const DataTable = ({
  columns,
  rows,
  rowKey = '_id',
  caption = 'Dashboard data',
  className = '',
  tableClassName = '',
}) => {
  const tableId = useId();
  const getKey = (row, index) => (
    typeof rowKey === 'function' ? rowKey(row, index) : row[rowKey] ?? index
  );

  if (!rows.length) return null;

  return (
    <>
      <div className={`surface-card hidden overflow-hidden p-0 md:block ${className}`}>
        <div className="max-w-full overflow-x-auto">
          <table className={`w-full text-left text-sm ${tableClassName}`}>
            <caption className="sr-only">{caption}</caption>
            <thead className="sticky top-[4.75rem] z-10 bg-cream text-xs uppercase tracking-wide text-muted dark:bg-aubergine-800 dark:text-aubergine-200">
              <tr>
                {columns.map((column) => (
                  <th
                    key={`${tableId}-${column.key}`}
                    scope="col"
                    className={`px-5 py-4 ${column.align === 'right' ? 'text-right' : ''}`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-aubergine-800">
              {rows.map((row, index) => (
                <tr
                  key={getKey(row, index)}
                  className="text-ink transition-colors hover:bg-cream/60 dark:text-aubergine-50 dark:hover:bg-aubergine-800/60"
                >
                  {columns.map((column) => (
                    <td
                      key={`${tableId}-${column.key}-${getKey(row, index)}`}
                      className={`px-5 py-4 ${column.align === 'right' ? 'text-right' : ''}`}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid gap-3 md:hidden">
        {rows.map((row, index) => (
          <Card key={getKey(row, index)} className="p-4">
            <dl className="space-y-3">
              {columns.map((column) => (
                <div
                  key={`${tableId}-${column.key}-${getKey(row, index)}`}
                  className="grid grid-cols-[minmax(5rem,0.65fr)_minmax(0,1.35fr)] items-start gap-3 border-t border-line pt-3 first:border-0 first:pt-0 dark:border-aubergine-700"
                >
                  <dt className="text-xs font-medium text-muted dark:text-aubergine-200">{column.label}</dt>
                  <dd className="min-w-0 break-words text-sm text-ink dark:text-aubergine-50">
                    {column.render ? column.render(row) : row[column.key]}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </div>
    </>
  );
};

export {
  DashboardPageHeader,
  PageHeader,
  DashboardSkeleton,
  DashboardLinkButton,
  DashboardToolbar,
  SectionCard,
  StatCard,
  DataTable,
  InitialAvatar,
  StatusBadge,
  DashboardEmptyState,
  DashboardEmptyState as EmptyState,
};
