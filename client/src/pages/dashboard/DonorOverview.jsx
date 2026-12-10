import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import requestService from '../../services/requestService.js';
import formatDate from '../../utils/formatDate.js';

const DonorOverview = () => {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [savingAvailability, setSavingAvailability] = useState(false);
  const { data, loading, error, refetch } = useFetch(
    async () => {
      const [donations, eligibility, matchingData] = await Promise.all([
        dashboardService.history(),
        dashboardService.eligibility(),
        requestService.list({
          status: 'open',
          bloodGroup: user.bloodGroup || undefined,
          city: user.city || undefined,
          page: 1,
          limit: 5,
        }),
      ]);
      return { donations, eligibility, requests: matchingData.requests || [] };
    },
    [user.bloodGroup, user.city]
  );

  const toggleAvailability = async () => {
    setSavingAvailability(true);
    try {
      const updatedUser = await dashboardService.updateProfile({
        isAvailable: !user.isAvailable,
      });
      updateUser(updatedUser);
      toast({
        message: updatedUser.isAvailable
          ? 'You are now available to donate.'
          : 'Your availability is turned off.',
        type: 'success',
      });
    } catch (requestError) {
      toast({
        message: requestError.response?.data?.message || 'Could not update your availability.',
        type: 'error',
      });
    } finally {
      setSavingAvailability(false);
    }
  };

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Donor overview"
        title={`Welcome, ${user.name}`}
        description="A clear view of your donation history and the requests near you."
      />
      {loading ? (
        <div className="space-y-6" aria-label="Loading donor overview">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-28" />)}
          </div>
          <Skeleton className="h-48" />
          <Skeleton className="h-56" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <EmptyState title="Donor overview unavailable" description="Your dashboard data is not available yet." />
      ) : (
        <div className="space-y-7">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total donations" value={data.donations.length} icon="♥" />
            <StatCard
              label="Last donation"
              value={data.donations[0]?.date ? formatDate(data.donations[0].date) : '—'}
              icon="◷"
            />
            <StatCard
              label="Next eligible date"
              value={data.eligibility.nextEligibleDate ? formatDate(data.eligibility.nextEligibleDate) : data.eligibility.eligible ? 'Now' : '—'}
              icon="✓"
            />
            <Card className="p-5">
              <p className="text-sm font-medium text-muted dark:text-aubergine-200">Availability</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <Badge variant={user.isAvailable ? 'success' : 'closed'}>
                  {user.isAvailable ? 'Available' : 'Unavailable'}
                </Badge>
                <Button
                  variant={user.isAvailable ? 'secondary' : 'primary'}
                  size="sm"
                  loading={savingAvailability}
                  onClick={toggleAvailability}
                >
                  {user.isAvailable ? 'Turn off' : 'Turn on'}
                </Button>
              </div>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">Eligibility</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink dark:text-white">
                  {data.eligibility.eligible ? 'You may be eligible to donate' : 'Check before your next donation'}
                </h2>
              </div>
              <Badge variant={data.eligibility.eligible ? 'success' : 'warning'}>
                {data.eligibility.eligible ? 'Eligible' : 'Not eligible yet'}
              </Badge>
            </div>
            {!data.eligibility.eligible && data.eligibility.reasons?.length > 0 && (
              <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-muted dark:text-aubergine-200">
                {data.eligibility.reasons.map((reason) => <li key={reason}>{reason}</li>)}
              </ul>
            )}
            {data.eligibility.nextEligibleDate && (
              <p className="mt-3 text-sm text-muted dark:text-aubergine-200">
                Next eligible date: <strong className="text-ink dark:text-white">{formatDate(data.eligibility.nextEligibleDate)}</strong>
              </p>
            )}
            <Link to="/eligibility" className="mt-4 inline-block text-sm font-semibold text-crimson-700 hover:underline dark:text-red-300">
              Review eligibility guidance →
            </Link>
          </Card>

          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">Nearby opportunities</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink dark:text-white">Open requests matching you</h2>
              </div>
              <Button as={Link} to="/requests" variant="ghost" size="sm">Browse requests →</Button>
            </div>
            {data.requests.length ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {data.requests.map((request) => (
                  <Card key={request._id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Badge variant="critical">{request.bloodGroup}</Badge>
                      <Badge variant={request.urgency}>{request.urgency}</Badge>
                    </div>
                    <h3 className="mt-4 font-semibold text-ink dark:text-white">{request.hospital}</h3>
                    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                      {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
                    </p>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState title="No matching requests right now" description="New open requests for your blood group and area will appear here." />
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default DonorOverview;
