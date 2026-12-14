import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft, BarChart3, Bell, CalendarDays, ChevronDown, ChevronLeft,
  CircleUserRound, Droplet, HeartHandshake, LayoutDashboard, LogOut, Menu,
  MessageSquareText, PanelLeftClose, PanelLeftOpen, Settings2, ShieldCheck,
  UsersRound, X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import ThemeToggle from './ThemeToggle.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';

const navigation = {
  donor: [
    { title: 'Workspace', items: [
      { to: '/dashboard/donor', label: 'Overview', icon: LayoutDashboard },
      { to: '/dashboard/donations', label: 'Donation history', icon: Droplet },
      { to: '/dashboard/responses', label: 'My responses', icon: MessageSquareText },
    ] },
    { title: 'Account', items: [
      { to: '/dashboard/profile', label: 'Profile & settings', icon: Settings2 },
    ] },
  ],
  requester: [
    { title: 'Workspace', items: [
      { to: '/dashboard/requester', label: 'Overview', icon: LayoutDashboard },
      { to: '/dashboard/requests', label: 'My requests', icon: HeartHandshake },
      { to: '/dashboard/requests/new', label: 'New request', icon: Droplet },
    ] },
    { title: 'Account', items: [
      { to: '/dashboard/profile', label: 'Profile & settings', icon: Settings2 },
    ] },
  ],
  admin: [
    { title: 'Workspace', items: [
      { to: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
      { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    ] },
    { title: 'Management', items: [
      { to: '/dashboard/users', label: 'People', icon: UsersRound },
      { to: '/dashboard/requests', label: 'Requests', icon: HeartHandshake },
      { to: '/dashboard/camps', label: 'Donation camps', icon: CalendarDays },
    ] },
    { title: 'Account', items: [
      { to: '/dashboard/profile', label: 'Profile & settings', icon: Settings2 },
    ] },
  ],
};

const getInitials = (name = '') => name.trim().split(/\s+/).slice(0, 2)
  .map((part) => part[0] || '').join('').toUpperCase() || 'U';

function currentPageLabel(pathname, groups) {
  if (pathname.endsWith('/requests/new')) return 'New request';
  if (/\/requests\/[^/]+$/.test(pathname) && !pathname.endsWith('/requests')) return 'Request details';
  const items = groups.flatMap((group) => group.items);
  const match = items.find((item) => item.to === pathname);
  if (match) return match.label;
  const parent = items.find((item) => item.to === '/dashboard/requests' && pathname.startsWith(`${item.to}/`));
  return parent?.label || 'Overview';
}

function DashboardSidebar({ groups, user, collapsed, onToggle, onLogout, onNavigate, mobile = false }) {
  const { pathname } = useLocation();

  const isItemActive = (to) => pathname === to
    || (to === '/dashboard/requests' && pathname.startsWith(`${to}/`) && !pathname.endsWith('/new'));

  return (
    <aside className={`flex h-full flex-col border-r border-line/70 bg-ivory/95 transition-[width] duration-300 dark:border-aubergine-700/70 dark:bg-aubergine-950 ${
      collapsed && !mobile ? 'w-[5.25rem]' : 'w-[17rem]'
    }`}>
      <div className={`flex h-[4.75rem] shrink-0 items-center border-b border-line/70 dark:border-aubergine-700/70 ${
        collapsed && !mobile ? 'justify-center px-2' : 'justify-between px-5'
      }`}>
        <Link
          to="/"
          onClick={onNavigate}
          aria-label="BloodLink home"
          className="flex min-w-0 items-center gap-3 rounded-xl text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-50"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson-700 text-white shadow-warm">
            <Droplet size={20} fill="currentColor" aria-hidden="true" />
          </span>
          {(!collapsed || mobile) && (
            <span className="truncate font-serif text-[1.35rem] font-semibold tracking-normal">BloodLink</span>
          )}
        </Link>
        {!mobile && !collapsed && (
          <button
            type="button"
            onClick={onToggle}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-gold-dark md:flex"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {collapsed && !mobile && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute left-[4.2rem] top-[1.12rem] z-10 hidden h-8 w-8 items-center justify-center rounded-lg border border-line bg-ivory text-muted shadow-sm hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:border-aubergine-700 dark:bg-aubergine-950 dark:text-aubergine-200 md:flex"
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <PanelLeftOpen size={16} aria-hidden="true" />
        </button>
      )}

      <nav aria-label="Dashboard navigation" className={`flex-1 space-y-6 overflow-y-auto py-6 ${
        collapsed && !mobile ? 'px-2' : 'px-3'
      }`}>
        {groups.map((group) => (
          <section key={group.title}>
            {(!collapsed || mobile) && (
              <h2 className="mb-2 px-3 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted dark:text-aubergine-200">
                {group.title}
              </h2>
            )}
            <div className="space-y-1">
              {group.items.map(({ to, label, icon: Icon }) => {
                const active = isItemActive(to);
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end
                    onClick={onNavigate}
                    title={collapsed && !mobile ? label : undefined}
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative flex min-h-11 items-center gap-3 rounded-xl text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 ${
                      collapsed && !mobile ? 'justify-center px-2' : 'px-3'
                    } ${
                      active
                        ? 'bg-crimson-50 text-crimson-800 shadow-sm before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-crimson-700 dark:bg-crimson-900/35 dark:text-crimson-200 dark:before:bg-gold-dark'
                        : 'text-ink hover:bg-cream hover:text-crimson-800 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-aubergine-50'
                    }`}
                  >
                    <Icon size={19} className={`shrink-0 ${active ? 'text-crimson-700 dark:text-gold-dark' : 'text-muted group-hover:text-crimson-700 dark:text-aubergine-200 dark:group-hover:text-gold-dark'}`} aria-hidden="true" />
                    {(!collapsed || mobile) && <span className="truncate">{label}</span>}
                    {active && (!collapsed || mobile) && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold dark:bg-gold-dark" aria-hidden="true" />}
                  </NavLink>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className={`mt-auto border-t border-line/70 p-3 dark:border-aubergine-700/70 ${
        collapsed && !mobile ? 'flex flex-col items-center' : ''
      }`}>
        <Link
          to="/dashboard/profile"
          onClick={onNavigate}
          title={collapsed && !mobile ? 'Profile & settings' : undefined}
          aria-label={collapsed && !mobile ? `${user?.name || 'User'}, ${user?.role || 'account'}` : undefined}
          className={`flex min-h-12 items-center gap-3 rounded-xl p-2 transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:hover:bg-aubergine-800 ${
            collapsed && !mobile ? 'justify-center' : ''
          }`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/70 bg-cream font-semibold text-crimson-800 dark:border-gold-dark/60 dark:bg-aubergine-800 dark:text-gold-dark">
            {getInitials(user?.name)}
          </span>
          {(!collapsed || mobile) && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink dark:text-aubergine-50">{user?.name}</span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-gold-light px-2 py-0.5 text-[0.65rem] font-semibold capitalize text-ink dark:bg-gold-dark/20 dark:text-gold-dark">
                {user?.role === 'admin' && <ShieldCheck size={11} aria-hidden="true" />}
                {user?.role}
              </span>
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={onLogout}
          title={collapsed && !mobile ? 'Log out' : undefined}
          aria-label={collapsed && !mobile ? 'Log out' : undefined}
          className={`mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-crimson-50 hover:text-crimson-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-200 dark:hover:bg-crimson-900/30 dark:hover:text-crimson-200 ${
            collapsed && !mobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut size={18} aria-hidden="true" />
          {(!collapsed || mobile) && 'Log out'}
        </button>
      </div>
    </aside>
  );
}

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user?.name || 'user'}`}
        className="flex min-h-11 items-center gap-2 rounded-xl p-1.5 pr-2 text-left transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:hover:bg-aubergine-800"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson-100 text-xs font-bold text-crimson-800 dark:bg-crimson-900/50 dark:text-crimson-200">
          {getInitials(user?.name)}
        </span>
        <span className="hidden max-w-36 sm:block">
          <span className="block truncate text-xs font-semibold text-ink dark:text-aubergine-50">{user?.name}</span>
          <span className="block text-[0.68rem] capitalize text-muted dark:text-aubergine-200">{user?.role}</span>
        </span>
        <ChevronDown size={15} className={`hidden text-muted transition sm:block ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-56 rounded-2xl border border-line bg-white p-2 shadow-warm-lg dark:border-aubergine-700 dark:bg-aubergine-800">
        <div className="border-b border-line px-3 py-2 dark:border-aubergine-700">
          <p className="truncate text-sm font-semibold text-ink dark:text-aubergine-50">{user?.name}</p>
          <p className="mt-0.5 text-xs capitalize text-muted dark:text-aubergine-200">{user?.role} account</p>
          </div>
          <Link role="menuitem" to="/dashboard/profile" onClick={() => setOpen(false)} className="mt-1 flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-ink hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-50 dark:hover:bg-aubergine-700">
            <CircleUserRound size={17} aria-hidden="true" /> Profile & settings
          </Link>
          <Link role="menuitem" to="/" onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-ink hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-50 dark:hover:bg-aubergine-700">
            <ArrowLeft size={17} aria-hidden="true" /> Back to site
          </Link>
          <button role="menuitem" type="button" onClick={onLogout} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm text-crimson-800 hover:bg-crimson-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-crimson-200 dark:hover:bg-crimson-900/30">
            <LogOut size={17} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('bloodlink_dashboard_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const previousPathRef = useRef(pathname);
  const groups = navigation[user?.role] || [];
  const pageLabel = currentPageLabel(pathname, groups);
  const dashboardPath = `/dashboard/${user?.role || 'donor'}`;

  useEffect(() => {
    try {
      localStorage.setItem('bloodlink_dashboard_sidebar_collapsed', String(collapsed));
    } catch {
      // The preference remains usable for the current session when storage is unavailable.
    }
  }, [collapsed]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const getFocusable = () => drawerRef.current?.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ) || [];
    getFocusable()[0]?.focus();

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = getFocusable();
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) {
          event.preventDefault();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      if (drawerRef.current?.contains(document.activeElement)) {
        menuButtonRef.current?.focus();
      }
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname;
      setDrawerOpen(false);
    }
  }, [pathname]);

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
  };
  const closeDrawer = () => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <div
      className="min-h-screen bg-ivory text-ink dark:bg-aubergine-950 dark:text-aubergine-50"
      style={{ '--dashboard-sidebar-width': collapsed ? '5.25rem' : '17rem' }}
    >
      <div className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:block">
        <DashboardSidebar
          groups={groups}
          user={user}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          onLogout={handleLogout}
        />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={closeDrawer}
            className="absolute inset-0 bg-aubergine-950/45 backdrop-blur-sm dashboard-backdrop-enter"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="pointer-events-none absolute inset-0"
          >
            <div className="pointer-events-auto absolute inset-y-0 left-0 dashboard-drawer-enter">
              <DashboardSidebar
                groups={groups}
                user={user}
                collapsed={false}
                mobile
                onToggle={() => {}}
                onLogout={handleLogout}
                onNavigate={closeDrawer}
              />
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close dashboard navigation"
              className="pointer-events-auto absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink shadow-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:bg-aubergine-800 dark:text-aubergine-50"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className={`min-h-screen transition-[margin] duration-300 ${collapsed ? 'md:ml-[5.25rem]' : 'md:ml-[17rem]'}`}>
        <header className="sticky top-0 z-20 border-b border-line/70 bg-ivory/85 backdrop-blur-xl dark:border-aubergine-700/70 dark:bg-aubergine-950/85">
          <div className="flex h-[4.75rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open dashboard navigation"
                aria-expanded={drawerOpen}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink transition hover:border-gold hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:border-aubergine-700 dark:bg-aubergine-800 dark:text-aubergine-50 md:hidden"
              >
                <Menu size={19} aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted dark:text-aubergine-200">
                  <Link to={dashboardPath} className="rounded-sm hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:hover:text-gold-dark">Dashboard</Link>
                  <ChevronLeft size={13} className="rotate-180" aria-hidden="true" />
                  <span className="truncate text-ink dark:text-aubergine-50">{pageLabel}</span>
                </nav>
                <p className="mt-0.5 truncate font-serif text-lg font-semibold leading-tight tracking-normal text-ink dark:text-aubergine-50 sm:text-xl">
                  {pageLabel}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <button
                type="button"
                disabled
                aria-label="Notifications (coming soon)"
                title="Notifications coming soon"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted opacity-70 dark:border-aubergine-700 dark:text-aubergine-200"
              >
                <Bell size={19} aria-hidden="true" />
              </button>
              <AccountMenu user={user} onLogout={handleLogout} />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  );
}
