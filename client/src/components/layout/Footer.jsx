import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-16 border-t border-line bg-cream/60 dark:border-aubergine-800 dark:bg-aubergine-900/50">
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
      <div>
        <Link to="/" className="font-serif text-xl font-semibold text-ink dark:text-white">
          BloodLink
        </Link>
        <p className="mt-3 max-w-sm text-sm leading-6 text-muted dark:text-aubergine-200">
          A community connecting blood donors with people who need a helping hand.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-white">Quick links</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-muted dark:text-aubergine-200">
          <Link to="/donors" className="hover:text-crimson-700 dark:hover:text-red-300">Find donors</Link>
          <Link to="/requests" className="hover:text-crimson-700 dark:hover:text-red-300">Requests</Link>
          <Link to="/camps" className="hover:text-crimson-700 dark:hover:text-red-300">Camps</Link>
          <Link to="/eligibility" className="hover:text-crimson-700 dark:hover:text-red-300">Eligibility</Link>
        </div>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-white">Contact</h2>
        <a
          href="mailto:hello@bloodlink.org"
          className="mt-3 inline-block text-sm text-muted hover:text-crimson-700 dark:text-aubergine-200 dark:hover:text-red-300"
        >
          hello@bloodlink.org
        </a>
        <p className="mt-3 text-xs leading-5 text-muted dark:text-aubergine-200">
          For life-threatening emergencies, contact local emergency services. Do not wait for a
          platform response.
        </p>
      </div>
    </div>
    <div className="border-t border-line px-4 py-4 text-center text-xs text-muted dark:border-aubergine-800 dark:text-aubergine-200">
      © {new Date().getFullYear()} BloodLink. Built around community care.
    </div>
  </footer>
);

export default Footer;
