import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarClock, Check, CheckCircle2, Phone, X } from 'lucide-react';
import { DashboardEmptyState, DashboardPageHeader, InitialAvatar, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const responseDonorId = (response) => response.donor?._id || response.donor;

const RequesterRequestDetails = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [selectedDonors, setSelectedDonors] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { data, loading, error, refetch } = useFetch(
    async () => {
      const [request, responses] = await Promise.all([
        dashboardService.request(id),
        dashboardService.responses(id),
      ]);
      return { request, responses };
    },
    [id]
  );
  const acceptedResponses = useMemo(
    () => (data?.responses || []).filter((response) => response.status === 'accepted'),
    [data]
  );
  const firstResponseDate = data?.responses
    ?.map((response) => response.date)
    .filter(Boolean)
    .sort((left, right) => new Date(left) - new Date(right))[0];
  const firstAcceptedDate = data?.responses
    ?.filter((response) => response.status === 'accepted')
    .map((response) => response.date)
    .filter(Boolean)
    .sort((left, right) => new Date(left) - new Date(right))[0];
  const refresh = () => {
    setModalOpen(false);
    setSelectedDonors([]);
    refetch();
  };

  const updateResponse = async (donorId, status) => {
    setActionLoading(true);
    try {
      await dashboardService.updateResponse(id, donorId, status);
      toast({ message: `Donor response ${status}.`, type: 'success' });
      if (status === 'declined') setConfirmAction(null);
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not update this response.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const closeRequest = async () => {
    setActionLoading(true);
    try {
      await dashboardService.closeRequest(id);
      toast({ message: 'Request closed.', type: 'success' });
      setConfirmAction(null);
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not close the request.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const fulfillRequest = async () => {
    if (!selectedDonors.length) return;
    setActionLoading(true);
    try {
      await dashboardService.fulfill(id, selectedDonors);
      toast({ message: 'Request marked fulfilled and donation records created.', type: 'success' });
      refresh();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not fulfill this request.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <section>
      <DashboardPageHeader
        title="Request details"
        description="Review donor responses and keep the request status up to date."
        action={<Button as={Link} to="/dashboard/requests" variant="secondary">← My requests</Button>}
      />
      {loading ? (
        <div className="space-y-5" aria-label="Loading request details">
          <Skeleton className="h-52" />
          <Skeleton className="h-72" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data?.request ? (
        <DashboardEmptyState
          title="Request not found"
          description="This request may have been removed or is no longer available."
          action={<Button as={Link} to="/dashboard/requests" variant="secondary">Back to my requests</Button>}
        />
      ) : (
        <div className="space-y-7">
          <Card className="p-5 sm:p-7">
            <ol aria-label="Request progress" className="mb-7 grid grid-cols-2 gap-4 border-b border-line pb-6 dark:border-aubergine-700 sm:grid-cols-4">
              {[
                { label: 'Created', date: data.request.createdAt, done: Boolean(data.request.createdAt) },
                { label: 'Responses received', date: firstResponseDate, done: data.responses.length > 0 },
                { label: 'Accepted', date: firstAcceptedDate, done: acceptedResponses.length > 0 },
                { label: 'Fulfilled', date: null, done: data.request.status === 'fulfilled' },
              ].map((step, index) => (
                <li key={step.label} className="relative flex items-start gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    step.done
                      ? 'bg-success/10 text-success dark:bg-success/20 dark:text-emerald-300'
                      : 'bg-cream text-muted dark:bg-aubergine-800 dark:text-aubergine-200'
                  }`}>
                    {step.done ? <Check size={16} aria-hidden="true" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className={`block text-xs font-semibold sm:text-sm ${step.done ? 'text-ink dark:text-aubergine-50' : 'text-muted dark:text-aubergine-200'}`}>{step.label}</span>
                    {step.date && <span className="mt-1 block text-[0.68rem] text-muted dark:text-aubergine-200">{formatDate(step.date)}</span>}
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={data.request.status} />
                  <Badge variant={data.request.urgency}>{data.request.urgency}</Badge>
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-ink dark:text-aubergine-50">{data.request.hospital}</h2>
                <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{data.request.city}</p>
              </div>
              {data.request.status === 'open' && (
                <div className="flex flex-wrap gap-2">
                  {acceptedResponses.length > 0 && (
                    <Button variant="primary" onClick={() => setModalOpen(true)}>Mark as fulfilled</Button>
                  )}
                  <Button variant="danger" loading={actionLoading} onClick={() => setConfirmAction({ type: 'close' })}>Close request</Button>
                </div>
              )}
            </div>
            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <p className="rounded-xl bg-cream/60 p-3 dark:bg-aubergine-800"><span className="text-xs text-muted dark:text-aubergine-200">Blood group</span><br /><strong className="mt-1 inline-block text-ink dark:text-aubergine-50">{data.request.bloodGroup}</strong></p>
              <p className="rounded-xl bg-cream/60 p-3 dark:bg-aubergine-800"><span className="text-xs text-muted dark:text-aubergine-200">Units needed</span><br /><strong className="mt-1 inline-block text-ink dark:text-aubergine-50">{data.request.units}</strong></p>
              <p className="rounded-xl bg-cream/60 p-3 dark:bg-aubergine-800"><span className="text-xs text-muted dark:text-aubergine-200">Needed by</span><br /><strong className="mt-1 inline-block text-ink dark:text-aubergine-50">{formatDate(data.request.neededBy, { hour: 'numeric', minute: '2-digit' })}</strong></p>
              <p className="rounded-xl bg-cream/60 p-3 dark:bg-aubergine-800"><span className="text-xs text-muted dark:text-aubergine-200">Patient</span><br /><strong className="mt-1 inline-block text-ink dark:text-aubergine-50">{data.request.patientName || 'Not specified'}</strong></p>
            </div>
          </Card>

          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-crimson-700 dark:text-crimson-300">Donor activity</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink dark:text-aubergine-50">Responses ({data.responses.length})</h2>
              </div>
            </div>
            {!data.responses.length ? (
              <DashboardEmptyState
                title="No donor responses yet"
                description="Donor responses will appear here when someone offers to help."
                action={<Button as={Link} to="/dashboard/requests" variant="secondary">Back to my requests</Button>}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {data.responses.map((response) => {
                  const donor = response.donor || {};
                  const donorId = responseDonorId(response);
                  return (
                    <Card key={donorId} className="p-5 transition hover:-translate-y-0.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <InitialAvatar name={donor.name || 'BloodLink donor'} />
                          <div className="min-w-0">
                            <h3 className="truncate font-semibold text-ink dark:text-aubergine-50">{donor.name || 'BloodLink donor'}</h3>
                            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted dark:text-aubergine-200">
                              {donor.bloodGroup && <Badge variant="critical" className="px-2 py-0.5">{donor.bloodGroup}</Badge>}
                              {donor.city && <span>{donor.city}</span>}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={response.status} className="shrink-0" />
                      </div>
                      {response.message && <p className="mt-4 rounded-xl bg-cream/60 p-3 text-sm leading-6 text-ink dark:bg-aubergine-800 dark:text-aubergine-50">“{response.message}”</p>}
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted dark:text-aubergine-200"><CalendarClock size={14} aria-hidden="true" /> Responded {formatDate(response.date)}</p>
                      {response.status === 'accepted' && donor.phone && (
                        <a href={`tel:${donor.phone}`} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-success/10 px-3 text-sm font-semibold text-success hover:bg-success/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success dark:bg-success/20 dark:text-emerald-300">
                          <Phone size={15} aria-hidden="true" /> Call accepted donor
                        </a>
                      )}
                      {response.status === 'pending' && data.request.status === 'open' && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button size="sm" loading={actionLoading} onClick={() => updateResponse(donorId, 'accepted')}><CheckCircle2 size={15} aria-hidden="true" /> Accept</Button>
                          <Button size="sm" variant="secondary" loading={actionLoading} onClick={() => setConfirmAction({ type: 'decline', donorId, donorName: donor.name })}><X size={15} aria-hidden="true" /> Decline</Button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Confirm fulfilled donations">
        <p className="mb-4 text-sm text-muted dark:text-aubergine-200">
          Select the accepted donors who completed a donation for this request.
        </p>
        <p className="mb-3 rounded-xl bg-cream/70 px-3 py-2 text-sm font-medium text-ink dark:bg-aubergine-800 dark:text-aubergine-50" aria-live="polite">
          {selectedDonors.length} of {acceptedResponses.length} accepted {acceptedResponses.length === 1 ? 'donor' : 'donors'} selected
        </p>
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {acceptedResponses.map((response) => {
            const donorId = responseDonorId(response);
            const checked = selectedDonors.includes(donorId);
            return (
              <label key={donorId} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-line p-3 transition hover:border-gold dark:border-aubergine-700 dark:hover:border-gold-dark">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => setSelectedDonors((current) => checked ? current.filter((value) => value !== donorId) : [...current, donorId])}
                  className="h-4 w-4 accent-crimson-700"
                />
                <InitialAvatar name={response.donor?.name || 'BloodLink donor'} className="h-8 w-8 text-xs" />
                <span className="flex-1 text-sm font-medium text-ink dark:text-aubergine-50">{response.donor?.name || 'BloodLink donor'}</span>
                <StatusBadge status="accepted" />
              </label>
            );
          })}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button loading={actionLoading} disabled={!selectedDonors.length} onClick={fulfillRequest}><CheckCircle2 size={16} aria-hidden="true" /> Confirm fulfillment</Button>
        </div>
      </Modal>
      <Modal
        open={Boolean(confirmAction)}
        onClose={() => {
          if (!actionLoading) setConfirmAction(null);
        }}
        title={confirmAction?.type === 'close' ? 'Close this request?' : 'Decline this donor response?'}
      >
        <p className="text-sm leading-6 text-muted dark:text-aubergine-200">
          {confirmAction?.type === 'close'
            ? 'Donors will no longer be able to respond to this request.'
            : `Decline ${confirmAction?.donorName || 'this donor'}’s offer to help?`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" disabled={actionLoading} onClick={() => setConfirmAction(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={actionLoading}
            onClick={() => {
              if (confirmAction?.type === 'close') closeRequest();
              else if (confirmAction?.donorId) updateResponse(confirmAction.donorId, 'declined');
            }}
          >
            {confirmAction?.type === 'close' ? 'Close request' : 'Decline response'}
          </Button>
        </div>
      </Modal>
    </section>
  );
};

export default RequesterRequestDetails;
