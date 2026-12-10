import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce.js';
import useFetch from '../hooks/useFetch.js';
import { useAuth } from '../hooks/useAuth.js';
import campService from '../services/campService.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Input from '../components/ui/Input.jsx';
import { Skeleton } from '../components/ui/Loader.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import formatDate from '../utils/formatDate.js';

const Camps = () => {
  const [cityInput, setCityInput] = useState('');
  const [workingCampId, setWorkingCampId] = useState(null);
  const city = useDebounce(cityInput);
  const { user } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch(
    () => campService.list({ city: city.trim() || undefined }),
    [city]
  );

  const isRegistered = (camp) =>
    Boolean(
      user &&
        camp.registeredDonors?.some((donorId) => String(donorId?._id || donorId) === String(user._id))
    );

  const toggleRegistration = async (camp) => {
    if (!user) {
      navigate('/login', {
        state: { from: { pathname: `${location.pathname}${location.search}` } },
      });
      return;
    }

    setWorkingCampId(camp._id);
    const registered = isRegistered(camp);
    try {
      if (registered) await campService.unregister(camp._id);
      else await campService.register(camp._id);
      toast({
        message: registered ? 'You are unregistered from this camp.' : 'You are registered for this camp.',
        type: 'success',
      });
      refetch();
    } catch (requestError) {
      toast({
        message: requestError.response?.data?.message || 'We could not update your registration.',
        type: 'error',
      });
    } finally {
      setWorkingCampId(null);
    }
  };

  const camps = data?.camps || [];

  return (
    <section className="space-y-7">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_0.9fr]">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
            Meet your community
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink dark:text-white">Upcoming camps</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
            Find a local blood drive and reserve your place.
          </p>
        </header>
        <img
          src="/images/camp.svg"
          alt="Illustration of volunteers at a community blood donation camp"
          className="aspect-[2/1] w-full rounded-2xl border border-line object-cover shadow-warm dark:border-aubergine-700"
        />
      </div>

      <Card className="max-w-md p-4">
        <Input
          label="Filter by city"
          value={cityInput}
          onChange={(event) => setCityInput(event.target.value)}
          placeholder="Search by city"
          autoComplete="address-level2"
        />
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading camps">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-64" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : camps.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {camps.map((camp) => {
            const registered = isRegistered(camp);
            return (
              <Card
                key={camp._id}
                className={`flex h-full flex-col p-5 ${registered ? 'border-crimson-600/50 ring-1 ring-crimson-600/20 dark:border-red-300/40' : ''}`}
              >
                {registered && (
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-success">
                    You’re registered
                  </p>
                )}
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">
                  {formatDate(camp.date, { weekday: 'short' })}
                </p>
                <h2 className="mt-2 font-serif text-xl font-semibold text-ink dark:text-white">
                  {camp.title}
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Organizer</dt>
                    <dd className="mt-0.5 font-medium text-ink dark:text-white">{camp.organizer}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Venue</dt>
                    <dd className="mt-0.5 font-medium text-ink dark:text-white">{camp.venue}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <div>
                      <dt className="text-xs text-muted dark:text-aubergine-200">City</dt>
                      <dd className="mt-0.5 font-medium text-ink dark:text-white">{camp.city}</dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-xs text-muted dark:text-aubergine-200">Time</dt>
                      <dd className="mt-0.5 font-medium text-ink dark:text-white">{camp.timeSlot}</dd>
                    </div>
                  </div>
                </dl>
                <p className="mt-4 text-xs text-muted dark:text-aubergine-200">
                  {camp.registeredDonors?.length || 0} registered
                </p>
                <Button
                  variant={registered ? 'secondary' : 'primary'}
                  className="mt-auto w-full"
                  loading={workingCampId === camp._id}
                  onClick={() => toggleRegistration(camp)}
                >
                  {registered ? 'Unregister' : 'Register'}
                </Button>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No upcoming camps found"
          description="Try a different city or check back for new events."
        />
      )}
    </section>
  );
};

export default Camps;
