import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Menu, X } from 'lucide-react';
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
  `nav-link relative min-h-11 rounded-lg px-2 py-2 text-sm font-medium transition-colors ${isActive ? 'is-active' : ''} ${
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
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuRef.current?.querySelector('button')?.focus();
      }
    };
    const handleOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [open]);

  if (mobile) {
    return (
      <div className="grid gap-2 border-t border-line pt-4 dark:border-aubergine-700">
        <p className="px-3 text-sm text-muted dark:text-aubergine-200">
          Signed in as <span className="font-semibold text-ink dark:text-white">{user.name}</span>
        </p>
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-cream dark:text-white dark:hover:bg-aubergine-800"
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
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-crimson-50 px-1 font-semibold text-crimson-700 ring-1 ring-crimson-700/10 hover:ring-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold dark:bg-aubergine-800 dark:text-red-200 dark:ring-aubergine-700"
      >
        {(user.name || 'U').slice(0, 1).toUpperCase()}
        <ChevronDown aria-hidden="true" className="mr-1 h-3.5 w-3.5" />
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
            className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-cream dark:text-aubergine-50 dark:hover:bg-aubergine-800"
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
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-crimson-700 hover:bg-crimson-50 dark:text-red-200 dark:hover:bg-aubergine-800"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    const handleScroll = () => setCompact(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b border-line/70 bg-ivory/85 backdrop-blur-2xl transition-[box-shadow] duration-300 dark:border-aubergine-800/80 dark:bg-aubergine-950/85 ${compact ? 'shadow-warm' : ''}`}>
      <div className={`mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 transition-[min-height,padding] duration-300 sm:px-6 lg:px-8 ${compact ? 'min-h-14 py-1' : 'min-h-[4.5rem] py-2'}`}>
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

        <div className="hidden items-center gap-3 xl:flex">
          <ThemeToggle />
          {loading ? (
            <Skeleton className="h-10 w-24 rounded-full" />
          ) : user ? (
            <AccountMenu user={user} onLogout={logout} />
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <Button as={Link} to="/register" size="sm" icon={Heart}>
                Become a donor
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-gold/60 hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold dark:border-aubergine-700 dark:text-white dark:hover:bg-aubergine-800"
          >
            {mobileOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-line bg-ivory px-4 py-4 shadow-warm dark:border-aubergine-800 dark:bg-aubergine-950 xl:hidden"
        >
          <div className="mx-auto grid max-w-[1200px] gap-1">
            {links.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={closeMobile}
                className={({ isActive }) => `${navLinkClass({ isActive })} ${isActive ? 'bg-crimson-50/80 dark:bg-aubergine-800/80' : ''}`}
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
              <div className="mt-3 grid gap-2 border-t border-line pt-4 dark:border-aubergine-700 sm:grid-cols-2">
                <Button as={Link} to="/register" icon={Heart} onClick={closeMobile}>
                  Become a donor
                </Button>
                <Button as={Link} to="/login" variant="secondary" onClick={closeMobile}>
                  Sign in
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
