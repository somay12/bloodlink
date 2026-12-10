const About = () => (
  <section className="grid items-center gap-8 py-5 md:grid-cols-2 md:py-12">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700 dark:text-red-300">
        About BloodLink
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
        Care, connected
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted dark:text-aubergine-200">
        BloodLink is a community-first platform built to make it easier to find support when it matters.
      </p>
    </div>
    <img
      src="/images/about.svg"
      alt="Illustration of a BloodLink donor profile connecting community members"
      className="w-full rounded-2xl shadow-warm"
    />
  </section>
);

export default About;
