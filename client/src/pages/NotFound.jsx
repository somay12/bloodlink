import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import Button from '../components/ui/Button.jsx';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="mx-auto grid min-h-[55vh] max-w-5xl items-center gap-8 py-12 md:grid-cols-[0.9fr_1.1fr]">
      <div className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-[2rem] bg-gradient-to-br from-crimson-50 via-cream to-gold-light/60 dark:from-aubergine-900 dark:via-aubergine-800 dark:to-[#594629]">
        <div aria-hidden="true" className="absolute inset-8 rounded-full border border-gold/40" />
        <div aria-hidden="true" className="absolute inset-14 rounded-full border border-crimson-600/20 dark:border-crimson-300/20" />
        <Compass aria-hidden="true" className="relative h-24 w-24 text-crimson-700 dark:text-crimson-200" strokeWidth={1.1} />
        <span className="absolute right-[18%] top-[20%] rounded-full bg-white px-3 py-1 font-serif text-lg font-semibold text-[#70521D] shadow-warm dark:bg-aubergine-900 dark:text-gold-dark">404</span>
      </div>
      <div className="text-center md:text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#70521D] dark:text-gold-dark">A little off the map</p>
        <h1 className="mt-3 font-serif text-h1 font-semibold text-ink dark:text-white">This page isn’t here.</h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-muted dark:text-aubergine-200">
          The link may have changed, or the page may have moved. Let’s get you back to the community.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
          <Button as={Link} to="/" icon={Home}>Return home</Button>
          <Button variant="secondary" icon={Search} as={Link} to="/donors">Find a donor</Button>
          <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate(-1)}>Go back</Button>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
