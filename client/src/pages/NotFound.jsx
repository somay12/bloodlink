import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';

const NotFound = () => (
  <Card className="mx-auto max-w-xl py-12 text-center">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700 dark:text-red-300">
      404 · Page not found
    </p>
    <h1 className="mt-3 font-serif text-3xl font-semibold text-ink dark:text-white">
      This page isn’t here
    </h1>
    <p className="mt-3 text-sm text-muted dark:text-aubergine-200">
      The link may be incorrect, or the page may have moved.
    </p>
    <Button as={Link} to="/" className="mt-6">
      Return home
    </Button>
  </Card>
);

export default NotFound;
