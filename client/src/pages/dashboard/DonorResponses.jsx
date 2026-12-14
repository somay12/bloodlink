import { Link } from 'react-router-dom';
import { CalendarClock, Droplet, MapPin, MessageSquareText } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const DonorResponses = () => {
  const { data, loading, error, refetch } = useFetch(dashboardService.responded, []);

  return (
    <section>
      <DashboardPageHeader title="My responses" description="Follow the status of requests you have responded to." />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2" aria-label="Loading responses">
          {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-40" />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data?.length ? (
        <DashboardEmptyState title="No responses yet" description="When you respond to a blood request, its status will be tracked here." action={<Link className="inline-flex min-h-11 items-center font-semibold text-crimson-700 hover:underline dark:text-crimson-300" to="/requests">Browse open requests</Link>} />
      ) : (
        <>
          <DashboardToolbar count={data.length} countLabel={data.length === 1 ? 'response' : 'responses'}>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50">
              <MessageSquareText size={16} className="text-gold" aria-hidden="true" /> Your response activity
            </span>
          </DashboardToolbar>
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((request) => (
              <Card key={request._id} className="p-5 transition hover:-translate-y-0.5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <Badge variant="critical" className="ring-1 ring-crimson-700/10">
                    <Droplet size={13} className="mr-1" aria-hidden="true" />{request.bloodGroup}
                  </Badge>
                  <StatusBadge status={request.donorResponse?.status || 'pending'} />
                </div>
                <h2 className="mt-4 font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{request.hospital}</h2>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted dark:text-aubergine-200">
                  <MapPin size={15} className="shrink-0 text-gold" aria-hidden="true" />
                  {request.city} <span className="mx-1 text-line" aria-hidden="true">·</span>
                  {request.units} {request.units === 1 ? 'unit' : 'units'}
                </p>
                <p className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-muted dark:border-aubergine-700 dark:text-aubergine-200">
                  <CalendarClock size={14} className="text-gold" aria-hidden="true" />
                  Responded {formatDate(request.donorResponse?.date)}
                </p>
              </Card>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default DonorResponses;
