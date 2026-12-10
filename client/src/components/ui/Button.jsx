const variants = {
  primary:
    'bg-crimson-700 text-white shadow-sm hover:bg-crimson-600 focus-visible:ring-crimson-600',
  secondary:
    'border border-line bg-cream text-ink hover:bg-ivory dark:border-aubergine-700 dark:bg-aubergine-800 dark:text-aubergine-50 dark:hover:bg-aubergine-700',
  ghost:
    'text-ink hover:bg-cream dark:text-aubergine-50 dark:hover:bg-aubergine-800',
  danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600',
};

const sizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

const Button = ({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) => (
  <Component
    type={Component === 'button' ? type : undefined}
    disabled={Component === 'button' ? disabled || loading : undefined}
    aria-disabled={Component !== 'button' && (disabled || loading) ? true : undefined}
    aria-busy={loading || undefined}
    className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-aubergine-950 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    {...props}
  >
    {loading && (
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      />
    )}
    {children}
  </Component>
);

export default Button;
