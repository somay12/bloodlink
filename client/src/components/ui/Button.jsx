import { LoaderCircle } from 'lucide-react';

const variants = {
  primary:
    'bg-primary text-white shadow-sm hover:bg-primary-dark active:bg-crimson-900 focus-visible:ring-primary dark:bg-crimson-600 dark:hover:bg-crimson-500 dark:active:bg-crimson-700',
  secondary:
    'border border-line bg-cream text-ink hover:border-gold/60 hover:bg-ivory active:bg-gold-light/70 dark:border-aubergine-700 dark:bg-aubergine-800 dark:text-aubergine-50 dark:hover:bg-aubergine-700',
  ghost:
    'text-ink hover:bg-cream active:bg-cream/70 dark:text-aubergine-50 dark:hover:bg-aubergine-800',
  danger:
    'bg-crimson-900 text-white hover:bg-crimson-800 active:bg-crimson-950 focus-visible:ring-crimson-700 dark:bg-crimson-800 dark:hover:bg-crimson-700',
};

const sizes = {
  sm: 'min-h-11 px-4 py-2 text-sm',
  md: 'min-h-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 px-6 py-3 text-base',
};

const Button = ({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  type = 'button',
  ...props
}) => (
  <Component
    type={Component === 'button' ? type : undefined}
    disabled={Component === 'button' ? disabled || loading : undefined}
    aria-disabled={Component !== 'button' && (disabled || loading) ? true : undefined}
    aria-busy={loading || undefined}
    className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 dark:focus-visible:ring-offset-aubergine-950 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    {...props}
  >
    {loading && (
      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
    )}
    {!loading && Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />}
    {children}
  </Component>
);

export default Button;
