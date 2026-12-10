import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const RequesterOverview = () => {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(dashboardService.myRequests, []);
  const requests = data || [];
  const openCount = requests.filter((request) => request.status === 'open').length;
  const fulfilledCount = requests.filter((request) => request.status === 'fulfilled').length;
  const responseCount = requests.reduce((total, request) => total + (request.responses?.length || 0), 0);

  return (
    <section>
      <DashboardPageHeader
        title={`Welcome, ${user.name}`}
        eyebrow="Requester overview"
        description="Track your requests and responses from the donor community."
        action={<Button as={Link} to="/dashboard/requests/new">Create request</Button>}
      />
      {loading ? (
        <div className="space-y-6" aria-label="Loading requester overview">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-28" />)}
          </div>
          <Skeleton className="h-60" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <EmptyState title="Request dashboard unavailable" description="Your request data could not be displayed." />
      ) : (
        <div className="space-y-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Open requests" value={openCount} icon="◷" />
            <StatCard label="Fulfilled requests" value={fulfilledCount} icon="✓" />
            <StatCard label="Total responses" value={responseCount} icon="↗" />
          </div>
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">Recent activity</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink dark:text-white">Recent requests</h2>
              </div>
              <Button as={Link} to="/dashboard/requests" variant="ghost" size="sm">All requests →</Button>
            </div>
            {requests.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {requests.slice(0, 4).map((request) => (
                  <Card key={request._id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Badge variant={request.status}>{request.status}</Badge>
                      <Badge variant={request.urgency}>{request.urgency}</Badge>
                    </div>
                    <h3 className="mt-3 font-semibold text-ink dark:text-white">{request.hospital}</h3>
                    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                      {request.bloodGroup} · {request.city} · {request.responses?.length || 0} responses
                    </p>
                    <p className="mt-2 text-xs text-muted dark:text-aubergine-200">
                      Needed by {formatDate(request.neededBy)}
                    </p>
                    <Link
                      to={`/dashboard/requests/${request._id}`}
                      className="mt-4 inline-block text-sm font-semibold text-crimson-700 hover:underline dark:text-red-300"
                    >
                      View details →
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No requests yet"
                description="Create a request to help donors understand what is needed."
                action={<Button as={Link} to="/dashboard/requests/new">Create your first request</Button>}
              />
            )}
          </section>
        </div>
      )}
    </section>
  );
};

export default RequesterOverview;
