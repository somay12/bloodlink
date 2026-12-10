import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const menuByRole = {
  donor: [
    { label: 'Overview', to: '/dashboard/donor', icon: '⌂' },
    { label: 'Donations', to: '/dashboard/donations', icon: '♥' },
    { label: 'Responses', to: '/dashboard/responses', icon: '↗' },
    { label: 'Profile', to: '/dashboard/profile', icon: '◎' },
  ],
  requester: [
    { label: 'Overview', to: '/dashboard/requester', icon: '⌂' },
    { label: 'My requests', to: '/dashboard/requests', icon: '▤' },
    { label: 'New request', to: '/dashboard/requests/new', icon: '+' },
    { label: 'Profile', to: '/dashboard/profile', icon: '◎' },
  ],
  admin: [
    { label: 'Overview', to: '/dashboard/admin', icon: '⌂' },
    { label: 'Analytics', to: '/dashboard/analytics', icon: '▥' },
    { label: 'Users', to: '/dashboard/users', icon: '♙' },
    { label: 'Requests', to: '/dashboard/requests', icon: '▤' },
    { label: 'Camps', to: '/dashboard/camps', icon: '⌖' },
    { label: 'Profile', to: '/dashboard/profile', icon: '◎' },
  ],
};

const DashboardSidebar = ({ user, onNavigate, mobile = false }) => (
  <div className="flex h-full flex-col">
    <Link
      to="/"
      onClick={onNavigate}
      className="flex items-center gap-2 px-5 py-5 font-serif text-xl font-semibold text-ink dark:text-white"
    >
      <span className="text-2xl text-crimson-700 dark:text-red-300" aria-hidden="true">♥</span>
      BloodLink
    </Link>
    <div className="mx-4 rounded-2xl bg-cream/70 p-3 dark:bg-aubergine-800/70">
      <p className="truncate text-sm font-semibold text-ink dark:text-white">{user.name}</p>
      <Badge className="mt-2" variant={user.role === 'admin' ? 'critical' : 'normal'}>
        {user.role}
      </Badge>
    </div>
    <nav aria-label="Dashboard navigation" className="mt-5 grid gap-1 px-3">
      {(menuByRole[user.role] || []).map(({ label, to, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={label === 'Overview' || label === 'My requests'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-crimson-50 text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200'
                : 'text-muted hover:bg-cream hover:text-ink dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-white'
            }`
          }
        >
          <span aria-hidden="true" className="w-5 text-center text-base">{icon}</span>
          {label}
        </NavLink>
      ))}
    </nav>
    <div className="mt-auto border-t border-line p-4 dark:border-aubergine-800">
      <Link
        to="/"
        onClick={onNavigate}
        className="block rounded-xl px-3 py-2 text-sm text-muted hover:bg-cream hover:text-ink dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-white"
      >
        ← Back to BloodLink
      </Link>
    </div>
    {mobile && <span className="sr-only">Dashboard menu</span>}
  </div>
);

const DashboardLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory text-ink dark:bg-aubergine-950 dark:text-aubergine-50 md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-white/70 dark:border-aubergine-800 dark:bg-aubergine-900/50 md:block">
        <DashboardSidebar user={user} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="absolute inset-0 bg-aubergine-950/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative h-full w-[min(20rem,85vw)] bg-white shadow-warm-lg dark:bg-aubergine-900">
            <DashboardSidebar user={user} mobile onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-4 border-b border-line/80 bg-ivory/90 px-4 backdrop-blur-xl dark:border-aubergine-800 dark:bg-aubergine-950/90 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="px-2 md:hidden"
              aria-label="Open dashboard menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <span aria-hidden="true" className="text-xl">☰</span>
            </Button>
            <span className="truncate text-sm font-semibold text-ink dark:text-white">
              {user.name}
            </span>
            <Badge variant={user.role === 'admin' ? 'critical' : 'normal'}>{user.role}</Badge>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <Outlet key={location.pathname} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
