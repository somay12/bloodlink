import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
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
        <EmptyState title="No responses yet" description="When you respond to a blood request, its status will be tracked here." action={<Link className="font-semibold text-crimson-700 hover:underline dark:text-red-300" to="/requests">Browse open requests</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((request) => (
            <Card key={request._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <Badge variant="critical">{request.bloodGroup}</Badge>
                <Badge variant={request.donorResponse?.status || 'pending'}>
                  {request.donorResponse?.status || 'pending'}
                </Badge>
              </div>
              <h2 className="mt-4 font-serif text-xl font-semibold text-ink dark:text-white">{request.hospital}</h2>
              <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
              </p>
              <p className="mt-3 text-xs text-muted dark:text-aubergine-200">
                Responded {formatDate(request.donorResponse?.date)}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
};

export default DonorResponses;
