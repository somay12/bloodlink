import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, Clock3, MapPin, UsersRound } from 'lucide-react';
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] dark:text-gold-dark">
            Meet your community
          </p>
          <h1 className="mt-2 font-serif text-h1 font-semibold text-ink dark:text-white">Upcoming camps</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
            Find a local blood drive and reserve your place.
          </p>
        </header>
        <img
          src="/images/camp.svg"
          alt="Illustration of volunteers at a community blood donation camp"
          width="800"
          height="400"
          fetchPriority="high"
          className="aspect-[2/1] w-full rounded-card border border-line object-cover shadow-warm-lg dark:border-aubergine-700"
        />
      </div>

      <Card className="sticky top-[4.25rem] z-20 max-w-md border-gold/20 bg-ivory/95 p-4 shadow-warm backdrop-blur-xl dark:bg-aubergine-950/95">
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
                interactive
                className={`flex h-full flex-col p-5 ${registered ? 'border-crimson-600/50 ring-1 ring-crimson-600/20 dark:border-red-300/40' : ''}`}
              >
                {registered && (
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-success">
                    You’re registered
                  </p>
                )}
                <div className="flex items-start gap-4">
                  <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-gold-light text-[#70521D] dark:bg-[#594629] dark:text-gold-dark">
                    <span className="font-serif text-2xl font-semibold leading-none">
                      {new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(new Date(camp.date))}
                    </span>
                    <span className="mt-1 text-xs font-semibold uppercase">
                      {new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(new Date(camp.date))}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-aubergine-200">
                      {formatDate(camp.date, { weekday: 'long' })}
                    </p>
                    <h2 className="mt-1 font-serif text-h4 font-semibold text-ink dark:text-white">
                      {camp.title}
                    </h2>
                  </div>
                </div>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-crimson-700 dark:text-crimson-200"><UsersRound aria-hidden="true" className="h-4 w-4" /></span>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Organizer</dt>
                    <dd className="-ml-2 font-medium text-ink dark:text-white">{camp.organizer}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-crimson-700 dark:text-crimson-200"><MapPin aria-hidden="true" className="h-4 w-4" /></span>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Venue</dt>
                    <dd className="-ml-2 font-medium text-ink dark:text-white">{camp.venue}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-crimson-700 dark:text-crimson-200"><Clock3 aria-hidden="true" className="h-4 w-4" /></span>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Time</dt>
                    <dd className="-ml-2 font-medium text-ink dark:text-white">{camp.timeSlot}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-crimson-700 dark:text-crimson-200"><CalendarDays aria-hidden="true" className="h-4 w-4" /></span>
                    <dt className="text-xs text-muted dark:text-aubergine-200">City</dt>
                    <dd className="-ml-2 font-medium text-ink dark:text-white">{camp.city}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream/70 px-3 py-2 text-xs text-muted dark:bg-aubergine-800 dark:text-aubergine-200">
                  <UsersRound aria-hidden="true" className="h-4 w-4 text-gold" />
                  <span><strong className="text-ink dark:text-white">{camp.registeredDonors?.length || 0}</strong> community members registered</span>
                </div>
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
