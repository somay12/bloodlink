import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce.js';
import useFetch from '../hooks/useFetch.js';
import { useAuth } from '../hooks/useAuth.js';
import donorService from '../services/donorService.js';
import Badge from '../components/ui/Badge.jsx';
import BloodGroupBadge from '../components/ui/BloodGroupBadge.jsx';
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

const DonorCard = ({ donor, onContact, contacting }) => (
  <Card className="flex h-full flex-col p-5">
    <div className="flex items-start justify-between gap-3">
      <BloodGroupBadge group={donor.bloodGroup} />
      <Badge variant={donor.eligible ? 'success' : 'warning'}>
        {donor.eligible ? 'Eligible to donate' : 'Eligibility unconfirmed'}
      </Badge>
    </div>
    <h2 className="mt-5 font-serif text-xl font-semibold text-ink dark:text-white">{donor.name}</h2>
    <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
      {[donor.city, donor.state].filter(Boolean).join(', ') || 'Location not listed'}
    </p>
    <p className="mt-4 flex items-center gap-2 text-sm text-muted dark:text-aubergine-200">
      <span
        aria-label={donor.isAvailable ? 'Available to donate' : 'Currently unavailable'}
        className={`h-2.5 w-2.5 rounded-full ${donor.isAvailable ? 'bg-success' : 'bg-muted/50'}`}
      />
      {donor.isAvailable ? 'Available' : 'Not available'}
    </p>
    <Button
      variant="secondary"
      className="mt-5 w-full"
      loading={contacting}
      onClick={() => onContact(donor)}
    >
      Request contact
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
      const contact = await donorService.requestContact(donor._id);
      setContactDetails({ donorName: donor.name, phone: contact.phone });
    } catch (requestError) {
      if ([404, 409].includes(requestError.response?.status)) {
        toast({
          message: 'This donor is not available for contact right now.',
          type: 'info',
        });
      } else {
        toast({
          message: requestError.response?.data?.message || 'We could not request this contact.',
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
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
          Find your community
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink dark:text-white">Find donors</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
          Explore donor profiles shared with the BloodLink community.
        </p>
      </header>

      <Card className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_auto] lg:items-end">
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
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(event) => updateParam('available', event.target.checked ? 'true' : '')}
            className="h-4 w-4 rounded border-line text-crimson-700 focus:ring-crimson-600"
          />
          Available only
        </label>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading donors">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-64" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : donors.length ? (
        <>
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
        />
      )}

      <Modal
        open={Boolean(contactDetails)}
        onClose={() => setContactDetails(null)}
        title={contactDetails ? `Contact ${contactDetails.donorName}` : 'Donor contact'}
      >
        {contactDetails && (
          <div>
            <p className="text-sm text-muted dark:text-aubergine-200">
              This donor is available to contact.
            </p>
            <a
              href={`tel:${contactDetails.phone}`}
              className="mt-3 inline-block rounded-lg bg-cream px-3 py-2 font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:bg-aubergine-800 dark:text-white"
            >
              {contactDetails.phone}
            </a>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default Donors;
