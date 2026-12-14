import { lazy, Suspense } from 'react';
import { DashboardEmptyState, DashboardPageHeader, SectionCard } from '../../components/dashboard/DashboardUI.jsx';
import Button from '../../components/ui/Button.jsx';
import { Link } from 'react-router-dom';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';

const AdminAnalyticsCharts = lazy(() => import('../../components/dashboard/AdminAnalyticsCharts.jsx'));

const AdminAnalytics = () => {
  const { data, loading, error, refetch } = useFetch(adminService.analytics, []);
  const hasAnalytics = Boolean(
    data && [
      data.requestsByBloodGroup,
      data.donationsPerMonth,
      data.usersByRole,
      data.requestsByStatus,
      data.topCities,
    ].some((items) => items?.length)
  );

  return (
    <section>
      <DashboardPageHeader
        title="Platform analytics"
        description="Trends across requests, donations, and the BloodLink community."
      />
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2" aria-label="Loading analytics">
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-80" />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <DashboardEmptyState
          title="Analytics unavailable"
          description="Chart data could not be loaded."
          action={<Button variant="secondary" onClick={refetch}>Reload analytics</Button>}
        />
      ) : !hasAnalytics ? (
        <DashboardEmptyState
          title="Analytics are warming up"
          description="Charts will appear as BloodLink activity is recorded."
          action={<Button as={Link} to="/dashboard/admin" variant="secondary">Back to overview</Button>}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Suspense fallback={<>{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-80" />)}</>}>
            <AdminAnalyticsCharts data={data} />
          </Suspense>
          <SectionCard
            title="Top donor cities"
            action={<span className="rounded-full bg-gold-light px-3 py-1 text-xs font-semibold text-ink dark:bg-gold-dark/20 dark:text-gold-dark">Top 5</span>}
            className="min-w-0 p-5"
          >
            {data.topCities?.length ? (
              <ol className="space-y-1">
                {data.topCities.map((item, index) => (
                  <li key={item.city} className="flex min-h-12 items-center justify-between gap-4 border-b border-line py-2 last:border-0 dark:border-aubergine-800">
                    <span className="flex min-w-0 items-center gap-3 text-sm text-ink dark:text-aubergine-50">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-semibold text-crimson-800 dark:bg-aubergine-800 dark:text-crimson-200">{index + 1}</span>
                      <span className="truncate">{item.city}</span>
                    </span>
                    <span className="rounded-full bg-crimson-50 px-3 py-1 text-sm font-semibold tabular-nums text-crimson-800 dark:bg-crimson-900/35 dark:text-crimson-200">{item.count}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <DashboardEmptyState
                title="No city data yet"
                description="City rankings will appear as donors join."
                action={<Button as={Link} to="/dashboard/users" variant="secondary">Manage people</Button>}
              />
            )}
          </SectionCard>
        </div>
      )}
    </section>
  );
};

export default AdminAnalytics;
