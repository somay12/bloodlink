import Card from './Card.jsx';

const StatCard = ({ label, value, detail, icon, className = '' }) => (
  <Card interactive className={`relative min-w-0 overflow-hidden p-5 sm:p-6 ${className}`}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted dark:text-aubergine-200">{label}</p>
        <p className="mt-3 break-words font-serif text-2xl font-semibold leading-tight tabular-nums text-ink dark:text-aubergine-50 sm:text-3xl">
          {value}
        </p>
        {detail && <p className="mt-2 text-xs leading-5 text-muted dark:text-aubergine-200">{detail}</p>}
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

export default StatCard;
