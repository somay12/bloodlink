const Card = ({ as: Component = 'section', children, className = '', interactive = false, ...props }) => (
  <Component
    className={`surface-card p-5 sm:p-6 ${interactive ? 'hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-warm-lg' : ''} ${className}`}
    {...props}
  >
    {children}
  </Component>
);

export default Card;
