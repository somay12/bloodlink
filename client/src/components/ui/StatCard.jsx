import Card from './Card.jsx';

const StatCard = ({ label, value, detail, icon, className = '' }) => (
  <Card className={`p-5 ${className}`}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-muted dark:text-aubergine-200">{label}</p>
        <p className="mt-3 font-serif text-3xl font-semibold text-ink dark:text-aubergine-50">
          {value}
        </p>
        {detail && <p className="mt-1 text-xs text-muted dark:text-aubergine-200">{detail}</p>}
      </div>
      {icon && (
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200"
        >
          {icon}
        </span>
      )}
    </div>
  </Card>
);

export default StatCard;
