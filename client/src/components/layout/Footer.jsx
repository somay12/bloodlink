import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Mail, ShieldPlus } from 'lucide-react';

const Footer = () => (
  <footer className="mt-20 border-t border-line bg-[#F7F1E9] dark:border-aubergine-800 dark:bg-aubergine-900/70">
    <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.2fr] lg:px-8 lg:py-16">
      <div>
        <Link to="/" className="inline-flex items-center gap-2 font-serif text-2xl font-semibold text-ink dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson-700 text-white"><Heart aria-hidden="true" className="h-4 w-4 fill-current" /></span>
          BloodLink
        </Link>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted dark:text-aubergine-200">
          A community connecting blood donors with people who need a helping hand.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-muted dark:text-aubergine-200">
          <ShieldPlus aria-hidden="true" className="h-4 w-4 text-gold" />
          Care starts with a trusted connection.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-white">Explore</h2>
        <div className="mt-4 grid gap-2.5 text-sm text-muted dark:text-aubergine-200">
          <Link to="/donors" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">Find donors</Link>
          <Link to="/requests" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">Blood requests</Link>
          <Link to="/camps" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">Donation camps</Link>
        </div>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-white">Helpful resources</h2>
        <div className="mt-4 grid gap-2.5 text-sm text-muted dark:text-aubergine-200">
          <Link to="/eligibility" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">Eligibility guidance</Link>
          <Link to="/about" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">About BloodLink</Link>
          <Link to="/register" className="transition-colors hover:text-crimson-700 dark:hover:text-crimson-200">Join the community</Link>
        </div>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-white">Get in touch</h2>
        <a
          href="mailto:hello@bloodlink.org"
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-crimson-800 transition-colors hover:text-crimson-600 dark:text-crimson-200 dark:hover:text-white"
        >
          <Mail aria-hidden="true" className="h-4 w-4" />
          hello@bloodlink.org
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
        <p className="mt-3 text-xs leading-5 text-muted dark:text-aubergine-200">
          For life-threatening emergencies, contact local emergency services. Do not wait for a platform response.
        </p>
      </div>
    </div>
    <div className="gold-divider mx-auto max-w-[1200px]" />
    <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-5 text-xs text-muted dark:text-aubergine-200 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
      <p>© {new Date().getFullYear()} BloodLink. Built around community care.</p>
      <p className="max-w-2xl leading-5">BloodLink is a community connection platform, not a medical provider. Always follow guidance from licensed healthcare professionals.</p>
    </div>
  </footer>
);

export default Footer;
