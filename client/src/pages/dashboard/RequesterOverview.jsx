import { Link } from 'react-router-dom';
import { CalendarClock, CircleCheck, CircleDot, HeartHandshake, MessageCircle, Plus } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, SectionCard, StatCard, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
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
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <section>
      <DashboardPageHeader
        title={`Welcome, ${firstName}`}
        eyebrow="Requester overview"
        description="A clear view of your requests and responses from the donor community."
        action={<Button as={Link} to="/dashboard/requests/new"><Plus size={17} aria-hidden="true" /> New request</Button>}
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
        <DashboardEmptyState
          title="Request dashboard unavailable"
          description="Your request data could not be displayed."
          action={<Button variant="secondary" onClick={refetch}>Reload dashboard</Button>}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Open requests" value={openCount} detail="Waiting for donor responses" icon={<CircleDot size={20} />} />
            <StatCard label="Fulfilled requests" value={fulfilledCount} detail="Marked complete" icon={<CircleCheck size={20} />} />
            <StatCard label="Total responses" value={responseCount} detail="From the donor community" icon={<MessageCircle size={20} />} />
          </div>
          <SectionCard
            title="Recent requests"
            action={<Button as={Link} to="/dashboard/requests" variant="ghost" size="sm">All requests <span aria-hidden="true">→</span></Button>}
          >
            {requests.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {requests.slice(0, 4).map((request) => (
                  <Card key={request._id} className="p-5 transition hover:-translate-y-0.5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <StatusBadge status={request.status} />
                      <Badge variant={request.urgency}>{request.urgency}</Badge>
                    </div>
                    <h3 className="mt-4 font-semibold text-ink dark:text-aubergine-50">{request.hospital}</h3>
                    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                      {request.bloodGroup} <span className="mx-1 text-gold" aria-hidden="true">·</span> {request.city}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 dark:border-aubergine-700">
                      <p className="inline-flex items-center gap-1.5 text-xs text-muted dark:text-aubergine-200">
                        <CalendarClock size={14} className="text-gold" aria-hidden="true" />
                        Needed by {formatDate(request.neededBy)}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink dark:text-aubergine-50">
                        <HeartHandshake size={14} className="text-crimson-700 dark:text-crimson-300" aria-hidden="true" />
                        {request.responses?.length || 0} responses
                      </p>
                    </div>
                    <Link
                      to={`/dashboard/requests/${request._id}`}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-crimson-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-crimson-300"
                    >
                      View details <span aria-hidden="true">→</span>
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <DashboardEmptyState
                title="No requests yet"
                description="Create a request to help donors understand what is needed."
                action={<Button as={Link} to="/dashboard/requests/new"><Plus size={17} aria-hidden="true" /> Create your first request</Button>}
              />
            )}
          </SectionCard>
        </div>
      )}
    </section>
  );
};

export default RequesterOverview;
