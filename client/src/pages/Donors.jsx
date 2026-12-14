import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, MapPin, UsersRound } from 'lucide-react';
import useDebounce from '../hooks/useDebounce.js';
import useFetch from '../hooks/useFetch.js';
import { useAuth } from '../hooks/useAuth.js';
import donorService from '../services/donorService.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Input from '../components/ui/Input.jsx';
import { Skeleton } from '../components/ui/Loader.jsx';
import Modal from '../components/ui/Modal.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Select from '../components/ui/Select.jsx';
import { useToast } from '../components/ui/Toast.jsx';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const eligibilityTooltip =
  'Based on age, weight and last donation date. The blood bank confirms eligibility.';

const DonorCard = ({ donor, onContact, contacting }) => (
  <Card interactive className="group flex h-full flex-col p-5 sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-crimson-700 bg-crimson-50 font-serif text-xl font-bold text-crimson-800 ring-4 ring-crimson-50/70 transition group-hover:border-gold group-hover:ring-gold-light dark:border-crimson-300 dark:bg-aubergine-800 dark:text-crimson-100 dark:ring-aubergine-800">
        {donor.bloodGroup || '—'}
      </div>
      <Badge
        variant={donor.eligible === true ? 'success' : donor.eligible === false ? 'normal' : 'warning'}
        title={eligibilityTooltip}
        aria-label={`${donor.eligible === true ? 'Likely eligible' : donor.eligible === false ? 'Not eligible yet' : 'Unconfirmed'}. ${eligibilityTooltip}`}
      >
        {donor.eligible === true
          ? 'Likely eligible'
          : donor.eligible === false
            ? 'Not eligible yet'
            : 'Unconfirmed'}
      </Badge>
    </div>
    <h2 className="mt-5 font-serif text-h3 font-semibold text-ink dark:text-white">{donor.name}</h2>
    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted dark:text-aubergine-200">
      <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
      {[donor.city, donor.state].filter(Boolean).join(', ') || 'Location not listed'}
    </p>
    <p className="mt-4 flex items-center gap-2 text-sm text-muted dark:text-aubergine-200">
      <span
        aria-label={donor.isAvailable ? 'Available to donate' : 'Currently unavailable'}
        className={`relative h-2.5 w-2.5 rounded-full ${donor.isAvailable ? 'bg-success before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-success/40' : 'bg-muted/50'}`}
      />
      {donor.isAvailable ? 'Available' : 'Not available'}
    </p>
    <Button
      variant="secondary"
      className="mt-auto mt-5 w-full"
      loading={contacting}
      onClick={() => onContact(donor)}
    >
      Contact via platform
    </Button>
  </Card>
);

const Donors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const bloodGroup = searchParams.get('bloodGroup') || '';
  const city = searchParams.get('city') || '';
  const availableOnly = searchParams.get('available') === 'true';
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const [cityInput, setCityInput] = useState(city);
  const [contactingDonorId, setContactingDonorId] = useState(null);
  const [contactDetails, setContactDetails] = useState(null);
  const debouncedCity = useDebounce(cityInput);

  const updateParam = useCallback(
    (key, value, resetPage = true) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set(key, value);
          else next.delete(key);
          if (resetPage && key !== 'page') next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    setCityInput(city);
  }, [city]);

  useEffect(() => {
    if (debouncedCity.trim() !== city) updateParam('city', debouncedCity.trim());
  }, [city, debouncedCity, updateParam]);

  const { data, loading, error, refetch } = useFetch(
    () =>
      donorService.list({
        bloodGroup: bloodGroup || undefined,
        city: city || undefined,
        available: availableOnly ? 'true' : undefined,
        page,
        limit: 9,
      }),
    [bloodGroup, city, availableOnly, page]
  );

  const requestContact = async (donor) => {
    if (!user) {
      navigate('/login', {
        state: { from: { pathname: `${location.pathname}${location.search}` } },
      });
      return;
    }

    setContactingDonorId(donor._id);
    try {
      await donorService.requestContact(donor._id);
      setContactDetails({ donorName: donor.name });
    } catch (requestError) {
      if ([404, 409].includes(requestError.response?.status)) {
        toast({
          message: 'This donor is not available for contact right now.',
          type: 'info',
        });
      } else {
        toast({
          message: requestError.response?.data?.message || 'We could not reach this donor right now. Please try again.',
          type: 'error',
        });
      }
    } finally {
      setContactingDonorId(null);
    }
  };

  const donors = data?.donors || [];

  return (
    <section className="space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] dark:text-gold-dark">
          Find your community
        </p>
        <h1 className="mt-2 font-serif text-h1 font-semibold text-ink dark:text-white">Find donors</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
          Explore donor profiles shared with the BloodLink community.
        </p>
      </header>

      <Card className="sticky top-[4.25rem] z-20 grid gap-4 border-gold/20 bg-ivory/95 p-4 shadow-warm backdrop-blur-xl dark:bg-aubergine-950/95 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_auto] lg:items-end">
        <div className="col-span-full flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted dark:text-aubergine-200">
          <Filter aria-hidden="true" className="h-4 w-4 text-gold" /> Refine your search
        </div>
        <Select
          label="Blood group"
          value={bloodGroup}
          onChange={(event) => updateParam('bloodGroup', event.target.value)}
        >
          <option value="">All blood groups</option>
          {bloodGroups.map((group) => (
            <option key={group} value={group}>{group}</option>
          ))}
        </Select>
        <Input
          label="City"
          value={cityInput}
          onChange={(event) => setCityInput(event.target.value)}
          placeholder="Search by city"
          autoComplete="address-level2"
        />
        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-medium text-ink hover:bg-cream/70 dark:text-aubergine-50 dark:hover:bg-aubergine-800/70">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(event) => updateParam('available', event.target.checked ? 'true' : '')}
            className="h-5 w-5 rounded border-line accent-crimson-700 focus:ring-crimson-600"
          />
          Available only
        </label>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading donors">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} className="space-y-4 p-5">
              <div className="flex justify-between"><Skeleton className="h-16 w-16 rounded-full" /><Skeleton className="h-7 w-32 rounded-full" /></div>
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-11 w-full" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : donors.length ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-muted dark:text-aubergine-200">
              <UsersRound aria-hidden="true" className="h-4 w-4 text-gold" />
              {data.total} {data.total === 1 ? 'donor' : 'donors'} found
            </p>
            {(bloodGroup || city || availableOnly) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCityInput('');
                  setSearchParams(new URLSearchParams(), { replace: true });
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor) => (
              <DonorCard
                key={donor._id}
                donor={donor}
                onContact={requestContact}
                contacting={contactingDonorId === donor._id}
              />
            ))}
          </div>
          {data.pages > 1 && (
            <Pagination
              page={data.page}
              pages={data.pages}
              onPageChange={(nextPage) => updateParam('page', String(nextPage), false)}
            />
          )}
        </>
      ) : (
        <EmptyState
          title="No donors found"
          description="Try changing the blood group or city filters."
          action={(bloodGroup || city || availableOnly) && (
            <Button
              variant="secondary"
              onClick={() => {
                setCityInput('');
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
            >
              Clear filters
            </Button>
          )}
        />
      )}

      <Modal
        open={Boolean(contactDetails)}
        onClose={() => setContactDetails(null)}
        title="Contact via platform"
      >
        {contactDetails && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted dark:text-aubergine-200">
              Your request to connect with <span className="font-semibold text-ink dark:text-white">{contactDetails.donorName}</span> has been recorded. For privacy, BloodLink does not share donor phone numbers or email addresses. Please use a blood request on the platform to coordinate safely.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/requests">Go to requests</Button>
              <Button variant="secondary" onClick={() => setContactDetails(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default Donors;
