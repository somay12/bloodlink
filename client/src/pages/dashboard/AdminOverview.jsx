import { Link } from 'react-router-dom';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';
import statsService from '../../services/statsService.js';

const AdminOverview = () => {
  const { data, loading, error, refetch } = useFetch(
    async () => {
      const [stats, analytics] = await Promise.all([statsService.get(), adminService.analytics()]);
      return { stats, analytics };
    },
    []
  );

  return (
    <section>
      <DashboardPageHeader
        title="Platform overview"
        description="A live snapshot of BloodLink activity and community reach."
        action={<Button as={Link} to="/dashboard/analytics" variant="secondary">View analytics</Button>}
      />
      {loading ? (
        <div className="space-y-6" aria-label="Loading platform overview">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-28" />)}</div>
          <Skeleton className="h-64" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <EmptyState title="Analytics unavailable" description="Platform totals could not be loaded." />
      ) : (
        <div className="space-y-7">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Registered donors" value={data.stats.donors ?? 0} icon="♥" />
            <StatCard label="Open requests" value={data.stats.openRequests ?? 0} icon="◷" />
            <StatCard label="Fulfilled requests" value={data.stats.fulfilledRequests ?? 0} icon="✓" />
            <StatCard label="Upcoming camps" value={data.stats.camps ?? 0} icon="⌖" />
          </div>
          <Card className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">Community insight</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink dark:text-white">Most active donor cities</h2>
              </div>
              <Button as={Link} to="/dashboard/users" variant="ghost" size="sm">Manage users →</Button>
            </div>
            {data.analytics.topCities?.length ? (
              <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {data.analytics.topCities.map((city, index) => (
                  <li key={city.city} className="rounded-xl bg-cream p-4 dark:bg-aubergine-800">
                    <p className="text-xs font-semibold text-muted dark:text-aubergine-200">#{index + 1}</p>
                    <p className="mt-1 font-semibold text-ink dark:text-white">{city.city}</p>
                    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{city.count} donors</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-muted dark:text-aubergine-200">City insights will appear as donors join.</p>
            )}
          </Card>
        </div>
      )}
    </section>
  );
};

export default AdminOverview;
