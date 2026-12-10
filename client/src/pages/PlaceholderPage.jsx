const PlaceholderPage = ({ eyebrow = 'BloodLink', title, description }) => (
  <section className="py-6 sm:py-12">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700 dark:text-red-300">
      {eyebrow}
    </p>
    <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
      {title}
    </h1>
    {description && (
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted dark:text-aubergine-200">
        {description}
      </p>
    )}
  </section>
);

export default PlaceholderPage;
