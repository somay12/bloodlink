import { Link } from 'react-router-dom';
import { CalendarDays, ChartNoAxesCombined, Droplet, HeartHandshake, UsersRound } from 'lucide-react';
import { DashboardEmptyState, DashboardPageHeader, SectionCard, StatCard } from '../../components/dashboard/DashboardUI.jsx';
import Button from '../../components/ui/Button.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';
import statsService from '../../services/statsService.js';

const AdminOverview = () => {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(
    async () => {
      const [stats, analytics] = await Promise.all([statsService.get(), adminService.analytics()]);
      return { stats, analytics };
    },
    []
  );
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <section>
      <DashboardPageHeader
        title={`Welcome, ${firstName}`}
        eyebrow="Platform overview"
        description="A live snapshot of BloodLink activity and community reach."
        action={<Button as={Link} to="/dashboard/analytics" variant="secondary"><ChartNoAxesCombined size={17} aria-hidden="true" /> View analytics</Button>}
      />
      {loading ? (
        <div className="space-y-6" aria-label="Loading platform overview">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-28" />)}</div>
          <Skeleton className="h-64" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <DashboardEmptyState
          title="Analytics unavailable"
          description="Platform totals could not be loaded."
          action={<Button variant="secondary" onClick={refetch}>Reload dashboard</Button>}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Registered donors" value={data.stats.donors ?? 0} detail="People ready to give" icon={<UsersRound size={20} />} />
            <StatCard label="Open requests" value={data.stats.openRequests ?? 0} detail="Currently seeking donors" icon={<Droplet size={20} />} />
            <StatCard label="Fulfilled requests" value={data.stats.fulfilledRequests ?? 0} detail="Marked as complete" icon={<HeartHandshake size={20} />} />
            <StatCard label="Upcoming camps" value={data.stats.camps ?? 0} detail="Community events ahead" icon={<CalendarDays size={20} />} />
          </div>
          <SectionCard
            title="Most active donor cities"
            action={<Button as={Link} to="/dashboard/users" variant="ghost" size="sm">Manage people <span aria-hidden="true">→</span></Button>}
          >
            <p className="text-sm text-muted dark:text-aubergine-200">Ranked by donor count from platform analytics.</p>
            {data.analytics.topCities?.length ? (
              <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {data.analytics.topCities.map((city, index) => (
                  <li key={city.city} className="rounded-2xl border border-line bg-cream/60 p-4 dark:border-aubergine-700 dark:bg-aubergine-800">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gold">#{index + 1}</p>
                    <p className="mt-2 font-semibold text-ink dark:text-aubergine-50">{city.city}</p>
                    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{city.count} donors</p>
                  </li>
                ))}
              </ol>
            ) : (
              <DashboardEmptyState
                title="No city insights yet"
                description="City rankings will appear as donors join."
                action={<Button as={Link} to="/dashboard/users" variant="secondary">Review people</Button>}
              />
            )}
          </SectionCard>
        </div>
      )}
    </section>
  );
};

export default AdminOverview;
