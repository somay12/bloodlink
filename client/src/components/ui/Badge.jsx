import { CircleCheck } from 'lucide-react';

const variants = {
  normal: 'bg-cream text-muted dark:bg-aubergine-800 dark:text-aubergine-200',
  urgent: 'bg-warning/10 text-warning dark:bg-warning/20 dark:text-amber-300',
  critical: 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200',
  open: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  fulfilled: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  closed: 'bg-cream text-muted dark:bg-aubergine-800 dark:text-aubergine-200',
  pending: 'bg-warning/10 text-warning dark:bg-warning/20 dark:text-amber-300',
  accepted: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  declined: 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200',
  completed: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  success: 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300',
  warning: 'bg-gold-light text-[#70521D] dark:bg-[#594629] dark:text-gold-dark',
  info: 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200',
};

const Badge = ({ children, variant = 'normal', className = '', verified = false, ...props }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${variants[variant] || variants.normal} ${className}`}
    {...props}
  >
    {verified && <CircleCheck aria-hidden="true" className="h-3.5 w-3.5" />}
    {children}
  </span>
);

export default Badge;
