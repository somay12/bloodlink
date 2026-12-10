import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce.js';
import useFetch from '../hooks/useFetch.js';
import { useAuth } from '../hooks/useAuth.js';
import requestService from '../services/requestService.js';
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
import Textarea from '../components/ui/Textarea.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import formatDate from '../utils/formatDate.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const urgencies = ['critical', 'urgent', 'normal'];

const Requests = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [bloodGroup, setBloodGroup] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [urgency, setUrgency] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);
  const [activeRequest, setActiveRequest] = useState(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const city = useDebounce(cityInput);

  const { data, loading, error, refetch } = useFetch(
    () =>
      requestService.list({
        bloodGroup: bloodGroup || undefined,
        city: city.trim() || undefined,
        urgency: urgency || undefined,
        status: showAll ? undefined : 'open',
        page,
        limit: 9,
      }),
    [bloodGroup, city, urgency, showAll, page]
  );

  const resetFilters = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const openResponse = (request) => {
    if (!user) {
      navigate('/login', {
        state: { from: { pathname: `${location.pathname}${location.search}` } },
      });
      return;
    }

    if (user.role !== 'donor') {
      toast({ message: 'Only donor accounts can respond to blood requests.', type: 'info' });
      return;
    }

    setActiveRequest(request);
  };

  const submitResponse = async (event) => {
    event.preventDefault();
    if (!activeRequest) return;

    setSubmitting(true);
    try {
      await requestService.respond(activeRequest._id, message);
      setActiveRequest(null);
      setMessage('');
      toast({ message: 'Your response has been sent.', type: 'success' });
      refetch();
    } catch (requestError) {
      const errorMessage = requestError.response?.data?.message || '';
      if (requestError.response?.status === 409 || /already responded/i.test(errorMessage)) {
        toast({ message: 'You have already responded to this request.', type: 'info' });
      } else {
        toast({
          message: errorMessage || 'We could not send your response. Please try again.',
          type: 'error',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const requests = data?.requests || [];

  return (
    <section className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
            Help when it matters
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink dark:text-white">
            Blood requests
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted dark:text-aubergine-200">
            Browse community requests. Urgent needs are shown first.
          </p>
        </div>
        {user?.role === 'requester' && (
          <Button as={Link} to="/dashboard" variant="secondary">
            My requests
          </Button>
        )}
      </header>

      <Card className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_auto] lg:items-end">
        <Select
          label="Blood group"
          value={bloodGroup}
          onChange={(event) => resetFilters(setBloodGroup)(event.target.value)}
        >
          <option value="">All blood groups</option>
          {bloodGroups.map((group) => (
            <option key={group} value={group}>{group}</option>
          ))}
        </Select>
        <Input
          label="City"
          value={cityInput}
          onChange={(event) => {
            setCityInput(event.target.value);
            setPage(1);
          }}
          placeholder="Search by city"
        />
        <Select
          label="Urgency"
          value={urgency}
          onChange={(event) => resetFilters(setUrgency)(event.target.value)}
        >
          <option value="">All urgencies</option>
          {urgencies.map((level) => (
            <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</option>
          ))}
        </Select>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50">
          <input
            type="checkbox"
            checked={showAll}
            onChange={(event) => {
              setShowAll(event.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 rounded border-line text-crimson-700 focus:ring-crimson-600"
          />
          Show all statuses
        </label>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading requests">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-64" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : requests.length ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {requests.map((request) => (
              <Card key={request._id} className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <BloodGroupBadge group={request.bloodGroup} />
                  <Badge variant={request.urgency}>{request.urgency}</Badge>
                </div>
                <h2 className="mt-5 font-serif text-xl font-semibold text-ink dark:text-white">
                  {request.hospital}
                </h2>
                <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{request.city}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Needed by</dt>
                    <dd className="mt-1 font-medium text-ink dark:text-white">
                      {formatDate(request.neededBy, { weekday: 'short' })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted dark:text-aubergine-200">Amount</dt>
                    <dd className="mt-1 font-medium text-ink dark:text-white">
                      {request.units} {request.units === 1 ? 'unit' : 'units'}
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto pt-5">
                  {request.status === 'open' && (!user || user.role === 'donor') ? (
                    <Button className="w-full" onClick={() => openResponse(request)}>
                      Respond
                    </Button>
                  ) : request.status !== 'open' ? (
                    <Badge variant={request.status}>{request.status}</Badge>
                  ) : (
                    <p className="text-center text-xs text-muted dark:text-aubergine-200">
                      Donor accounts can respond to this request.
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
          {data.pages > 1 && (
            <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
          )}
        </>
      ) : (
        <EmptyState
          title="No requests found"
          description="Try adjusting the filters or check back later."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setBloodGroup('');
                setCityInput('');
                setUrgency('');
                setShowAll(false);
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}

      <Modal
        open={Boolean(activeRequest)}
        onClose={() => {
          if (!submitting) {
            setActiveRequest(null);
            setMessage('');
          }
        }}
        title="Respond to this request"
      >
        {activeRequest && (
          <form onSubmit={submitResponse}>
            <p className="mb-4 text-sm text-muted dark:text-aubergine-200">
              Let the requester know you may be able to help at {activeRequest.hospital}.
            </p>
            <Textarea
              label="Message (optional)"
              rows={4}
              maxLength={500}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Share a short message"
            />
            <Button type="submit" loading={submitting} className="mt-5 w-full">
              Send response
            </Button>
          </form>
        )}
      </Modal>
    </section>
  );
};

export default Requests;
