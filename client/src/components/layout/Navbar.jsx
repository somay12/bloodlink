import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Button from '../ui/Button.jsx';
import { Skeleton } from '../ui/Loader.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Find Donors', to: '/donors' },
  { label: 'Requests', to: '/requests' },
  { label: 'Camps', to: '/camps' },
  { label: 'Eligibility', to: '/eligibility' },
  { label: 'About', to: '/about' },
];

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'text-crimson-700 dark:text-red-300'
      : 'text-muted hover:text-ink dark:text-aubergine-200 dark:hover:text-white'
  }`;

const DropMark = () => (
  <svg aria-hidden="true" viewBox="0 0 32 32" className="h-9 w-9">
    <path
      d="M16 3C13.2 7.5 7 14.2 7 19.3a9 9 0 1 0 18 0C25 14.2 18.8 7.5 16 3Z"
      fill="currentColor"
    />
    <path
      d="M12 20.5c.3 2.2 1.8 3.5 4 3.8"
      fill="none"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const AccountMenu = ({ user, onLogout, mobile = false, onNavigate }) => {
  const [open, setOpen] = useState(false);

  if (mobile) {
    return (
      <div className="grid gap-2 border-t border-line pt-4 dark:border-aubergine-700">
        <p className="px-3 text-sm text-muted dark:text-aubergine-200">
          Signed in as <span className="font-semibold text-ink dark:text-white">{user.name}</span>
        </p>
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-cream dark:text-white dark:hover:bg-aubergine-800"
        >
          Dashboard
        </Link>
        <Button
          variant="ghost"
          className="justify-start"
          onClick={() => {
            onLogout();
            onNavigate();
          }}
        >
          Logout
        </Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-crimson-50 font-semibold text-crimson-700 ring-1 ring-crimson-700/10 dark:bg-aubergine-800 dark:text-red-200 dark:ring-aubergine-700"
      >
        {(user.name || 'U').slice(0, 1).toUpperCase()}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-line bg-white p-2 shadow-warm dark:border-aubergine-700 dark:bg-aubergine-900"
        >
          <p className="truncate px-3 py-2 text-xs text-muted dark:text-aubergine-200">
            {user.name}
          </p>
          <Link
            role="menuitem"
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-cream dark:text-aubergine-50 dark:hover:bg-aubergine-800"
          >
            Dashboard
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-crimson-700 hover:bg-crimson-50 dark:text-red-200 dark:hover:bg-aubergine-800"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ivory/90 backdrop-blur-xl dark:border-aubergine-800 dark:bg-aubergine-950/90">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMobile}
          className="flex shrink-0 items-center gap-2 text-crimson-700 dark:text-red-300"
        >
          <DropMark />
          <span className="font-serif text-xl font-semibold tracking-tight text-ink dark:text-white">
            BloodLink
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {links.map(({ label, to }) => (
            <NavLink key={to} to={to} end={to === '/'} className={navLinkClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {loading ? (
            <Skeleton className="h-10 w-24 rounded-full" />
          ) : user ? (
            <AccountMenu user={user} onLogout={logout} />
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>
              <Button as={Link} to="/register" size="sm">
                Register
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink dark:border-aubergine-700 dark:text-white"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              {mobileOpen ? '×' : '☰'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-line bg-ivory px-4 py-3 dark:border-aubergine-800 dark:bg-aubergine-950 md:hidden"
        >
          <div className="mx-auto grid max-w-7xl gap-1">
            {links.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={closeMobile}
                className={navLinkClass}
              >
                {label}
              </NavLink>
            ))}
            {loading ? (
              <Skeleton className="mt-3 h-10 w-full" />
            ) : user ? (
              <AccountMenu
                user={user}
                onLogout={logout}
                mobile
                onNavigate={closeMobile}
              />
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4 dark:border-aubergine-700">
                <Button as={Link} to="/login" variant="secondary" onClick={closeMobile}>
                  Login
                </Button>
                <Button as={Link} to="/register" onClick={closeMobile}>
                  Register
                </Button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
