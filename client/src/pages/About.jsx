import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';

const About = () => (
  <div className="section-space">
    <section className="grid items-center gap-10 py-6 md:grid-cols-[1fr_0.9fr] md:py-14">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-gold-light px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] dark:bg-[#594629] dark:text-gold-dark">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> About BloodLink
        </p>
        <h1 className="mt-5 max-w-xl font-serif text-h1 font-semibold text-ink dark:text-white">Care, connected.</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted dark:text-aubergine-200">
          BloodLink is a community-first platform built to make it easier to find support when it matters.
          We bring donors, requesters, and local donation camps into one thoughtful place.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button as={Link} to="/donors" icon={ArrowRight}>Find donors</Button>
          <Button as={Link} to="/register" variant="secondary">Join BloodLink</Button>
        </div>
      </div>
      <img
        src="/images/about.svg"
        alt="Illustration of a BloodLink donor profile connecting community members"
        width="640"
        height="480"
        fetchPriority="high"
        className="aspect-[4/3] w-full rounded-card border border-line object-cover shadow-warm-lg dark:border-aubergine-700"
      />
    </section>

    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">What matters here</p>
      <h2 className="mt-2 font-serif text-h2 font-semibold text-ink dark:text-white">A clearer path to help.</h2>
      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {[
          [HeartHandshake, 'People first', 'A community space that makes it easier to offer help and ask for it.'],
          [MapPin, 'Local connection', 'Find donors, requests, and camps in the places people call home.'],
          [ShieldCheck, 'Thoughtful guidance', 'Share the details that matter while keeping medical decisions with care teams.'],
        ].map(([Icon, title, description]) => (
          <Card key={title} className="p-6 sm:p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-700 dark:bg-crimson-900/50 dark:text-crimson-200">
              <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.7} />
            </span>
            <h3 className="mt-5 font-serif text-h3 font-semibold text-ink dark:text-white">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted dark:text-aubergine-200">{description}</p>
          </Card>
        ))}
      </div>
    </section>
  </div>
);

export default About;
