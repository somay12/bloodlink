import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CalendarCheck2, CalendarClock, CheckCircle2, Clock3, MapPin, UsersRound } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, SectionCard, StatCard } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import requestService from '../../services/requestService.js';
import formatDate from '../../utils/formatDate.js';

const DAY_MS = 24 * 60 * 60 * 1000;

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

  const eligible = data?.eligibility?.eligible;
  const nextEligibleTime = data?.eligibility?.nextEligibleDate
    ? new Date(data.eligibility.nextEligibleDate).getTime()
    : null;
  const daysUntil = nextEligibleTime
    ? Math.max(0, Math.ceil((nextEligibleTime - Date.now()) / DAY_MS))
    : null;
  const lastDonationTime = user.lastDonationDate ? new Date(user.lastDonationDate).getTime() : null;
  const eligibilityWindow = lastDonationTime && nextEligibleTime
    ? Math.max(1, Math.ceil((nextEligibleTime - lastDonationTime) / DAY_MS))
    : null;
  const progress = eligible
    ? 100
    : (daysUntil !== null && eligibilityWindow
      ? Math.min(100, Math.max(0, ((eligibilityWindow - daysUntil) / eligibilityWindow) * 100))
      : 0);
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Donor overview"
        title={`Welcome, ${firstName}`}
        description="Your donation journey, eligibility, and nearby opportunities at a glance."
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
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total donations" value={data.donations.length} icon={<Activity size={20} />} />
            <StatCard
              label="Last donation"
              value={data.donations[0]?.date ? formatDate(data.donations[0].date) : '—'}
              icon={<CalendarClock size={20} />}
            />
            <StatCard
              label="Next eligible date"
              value={data.eligibility.nextEligibleDate ? formatDate(data.eligibility.nextEligibleDate) : eligible ? 'Today' : '—'}
              icon={<CalendarCheck2 size={20} />}
            />
            <Card className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted dark:text-aubergine-200">Availability</p>
                  <p className="mt-2 text-lg font-semibold text-ink dark:text-aubergine-50">
                    {user.isAvailable ? 'Ready to help' : 'Taking a break'}
                  </p>
                  <p className="mt-1 text-xs text-muted dark:text-aubergine-200">Let nearby requesters know</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(user.isAvailable)}
                  aria-label="Available to donate"
                  disabled={savingAvailability}
                  onClick={toggleAvailability}
                  className={`relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-aubergine-900 ${
                    user.isAvailable ? 'bg-success' : 'bg-muted/50 dark:bg-aubergine-700'
                  }`}
                >
                  <span className="sr-only">{savingAvailability ? 'Updating availability' : 'Toggle availability'}</span>
                  <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${user.isAvailable ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden p-5 sm:p-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div
                className="relative mx-auto flex h-32 w-32 shrink-0 items-center justify-center rounded-full sm:mx-0"
                role="img"
                aria-label={eligible ? 'Eligibility: can donate today' : `Eligibility progress: ${daysUntil ?? 'not available'} days until next eligible date`}
              >
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth="8" className="text-cream dark:text-aubergine-800" />
                  <circle
                    cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"
                    className={eligible ? 'text-success' : 'text-crimson-600 dark:text-crimson-400'}
                    strokeDasharray={`${2 * Math.PI * 51}`}
                    strokeDashoffset={`${2 * Math.PI * 51 * (1 - progress / 100)}`}
                  />
                </svg>
                <span className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-3xl font-semibold leading-none tabular-nums text-ink dark:text-aubergine-50">
                    {eligible ? '✓' : daysUntil === null ? '—' : daysUntil}
                  </span>
                  <span className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted dark:text-aubergine-200">
                    {eligible ? 'Ready today' : daysUntil === null ? 'Days' : daysUntil === 1 ? 'Day left' : 'Days left'}
                  </span>
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-crimson-700 dark:text-crimson-300">Eligibility</p>
                  <Badge variant={eligible ? 'success' : 'warning'}>
                    {eligible ? <><CheckCircle2 size={13} className="mr-1" aria-hidden="true" /> Eligible</> : <><Clock3 size={13} className="mr-1" aria-hidden="true" /> Not eligible yet</>}
                  </Badge>
                </div>
                <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-ink dark:text-aubergine-50 sm:text-3xl">
                  {eligible ? 'You can donate today' : 'Your next opportunity is getting closer'}
                </h2>
                {!eligible && data.eligibility.reasons?.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-sm text-muted dark:text-aubergine-200">
                    {data.eligibility.reasons.map((reason) => <li key={reason} className="flex gap-2"><span className="text-gold" aria-hidden="true">•</span>{reason}</li>)}
                  </ul>
                )}
                {data.eligibility.nextEligibleDate && (
                  <p className="mt-3 text-sm text-muted dark:text-aubergine-200">
                    Next eligible date: <strong className="font-semibold text-ink dark:text-aubergine-50">{formatDate(data.eligibility.nextEligibleDate)}</strong>
                  </p>
                )}
                <Link to="/eligibility" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-crimson-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-crimson-300">
                  Review eligibility guidance <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </Card>

          <SectionCard
            title="Open requests matching you"
            action={<Button as={Link} to="/requests" variant="ghost" size="sm">Browse requests <span aria-hidden="true">→</span></Button>}
          >
            {data.requests.length ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {data.requests.map((request) => (
                  <Card key={request._id} className="p-4 transition hover:-translate-y-0.5 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Badge variant="critical" className="ring-1 ring-crimson-700/10">{request.bloodGroup}</Badge>
                      <Badge variant={request.urgency}>{request.urgency}</Badge>
                    </div>
                    <h3 className="mt-4 line-clamp-1 font-semibold text-ink dark:text-aubergine-50">{request.hospital}</h3>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted dark:text-aubergine-200">
                      <MapPin size={15} className="shrink-0 text-gold" aria-hidden="true" /> {request.city}
                      <span className="mx-1 text-line" aria-hidden="true">·</span>
                      <UsersRound size={14} className="shrink-0" aria-hidden="true" /> {request.units} {request.units === 1 ? 'unit' : 'units'}
                    </p>
                  </Card>
                ))}
              </div>
            ) : (
              <DashboardEmptyState
                title="No matching requests right now"
                description="New open requests for your blood group and area will appear here."
                action={<Button as={Link} to="/requests" variant="secondary">Browse all requests</Button>}
              />
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
};

export default DonorOverview;
