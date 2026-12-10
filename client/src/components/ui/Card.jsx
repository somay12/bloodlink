const Card = ({ children, className = '', ...props }) => (
  <section className={`surface-card p-5 sm:p-6 ${className}`} {...props}>
    {children}
  </section>
);

export default Card;
