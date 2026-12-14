import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const tabs = ['all', 'open', 'fulfilled', 'closed'];

const RequesterRequests = () => {
  const [activeTab, setActiveTab] = useState('all');
  const { data, loading, error, refetch } = useFetch(dashboardService.myRequests, []);
  const visibleRequests = useMemo(
    () => (data || []).filter((request) => activeTab === 'all' || request.status === activeTab),
    [data, activeTab]
  );

  return (
    <section>
      <DashboardPageHeader
        title="My requests"
        description="Review responses and manage the status of your blood requests."
        action={<Button as={Link} to="/dashboard/requests/new"><span aria-hidden="true">+</span> New request</Button>}
      />
      <DashboardToolbar count={!loading && !error ? visibleRequests.length : undefined} countLabel={visibleRequests.length === 1 ? 'request' : 'requests'}>
        <div role="tablist" aria-label="Request status" className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const tabCount = tab === 'all'
              ? data?.length || 0
              : (data || []).filter((request) => request.status === tab).length;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 ${
                  activeTab === tab
                    ? 'bg-crimson-700 text-white shadow-warm'
                    : 'bg-cream text-muted hover:text-ink dark:bg-aubergine-800 dark:text-aubergine-200 dark:hover:text-aubergine-50'
                }`}
              >
                {tab === 'all' ? 'All' : tab}
                <span className={`rounded-full px-1.5 py-0.5 text-[0.68rem] tabular-nums ${activeTab === tab ? 'bg-white/20' : 'bg-white/70 dark:bg-aubergine-700'}`}>{tabCount}</span>
              </button>
            );
          })}
        </div>
      </DashboardToolbar>
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2" aria-label="Loading requests">
          {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-56" />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !visibleRequests.length ? (
        <DashboardEmptyState
          title={data?.length ? `No ${activeTab} requests` : 'No requests yet'}
          description={data?.length ? 'Choose another status to see more requests.' : 'Create your first request to get started.'}
          action={data?.length
            ? <Button variant="secondary" onClick={() => setActiveTab('all')}>Show all requests</Button>
            : <Button as={Link} to="/dashboard/requests/new">Create request</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleRequests.map((request) => (
            <Card key={request._id} className="flex flex-col p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <StatusBadge status={request.status} />
                <Badge variant={request.urgency}>{request.urgency}</Badge>
              </div>
              <h2 className="mt-4 font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{request.hospital}</h2>
              <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                {request.bloodGroup} · {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
              </p>
              <p className="mt-3 text-xs text-muted dark:text-aubergine-200">Needed by {formatDate(request.neededBy)}</p>
              <p className="mt-3 flex items-center gap-2 text-sm text-ink dark:text-aubergine-50">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-crimson-50 text-crimson-700 dark:bg-crimson-900/35 dark:text-crimson-200" aria-hidden="true">
                  {request.responses?.length || 0}
                </span>
                donor {(request.responses?.length || 0) === 1 ? 'response' : 'responses'}
              </p>
              <Button as={Link} to={`/dashboard/requests/${request._id}`} variant="secondary" className="mt-5 w-full">
                View responses
              </Button>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
};

export default RequesterRequests;
