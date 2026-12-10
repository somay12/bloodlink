const variants = {
  normal: 'bg-cream text-muted dark:bg-aubergine-800 dark:text-aubergine-200',
  urgent: 'bg-warning/10 text-warning dark:bg-warning/20 dark:text-amber-300',
  critical: 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200',
  open: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  fulfilled: 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200',
  closed: 'bg-cream text-muted dark:bg-aubergine-800 dark:text-aubergine-200',
  pending: 'bg-warning/10 text-warning dark:bg-warning/20 dark:text-amber-300',
  accepted: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  declined: 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200',
  completed: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  success: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  warning: 'bg-warning/10 text-warning dark:bg-warning/20 dark:text-amber-300',
};

const Badge = ({ children, variant = 'normal', className = '', ...props }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${variants[variant] || variants.normal} ${className}`}
    {...props}
  >
    {children}
  </span>
);

export default Badge;
