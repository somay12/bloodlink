import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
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
        <EmptyState title="Request not found" description="This request may have been removed or is no longer available." />
      ) : (
        <div className="space-y-7">
          <Card className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={data.request.status}>{data.request.status}</Badge>
                  <Badge variant={data.request.urgency}>{data.request.urgency}</Badge>
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-ink dark:text-white">{data.request.hospital}</h2>
                <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{data.request.city}</p>
              </div>
              {data.request.status === 'open' && (
                <div className="flex flex-wrap gap-2">
                  {acceptedResponses.length > 0 && (
                    <Button variant="primary" onClick={() => setModalOpen(true)}>Mark as fulfilled</Button>
                  )}
                  <Button variant="danger" loading={actionLoading} onClick={closeRequest}>Close request</Button>
                </div>
              )}
            </div>
            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <p><span className="text-muted dark:text-aubergine-200">Blood group</span><br /><strong>{data.request.bloodGroup}</strong></p>
              <p><span className="text-muted dark:text-aubergine-200">Units needed</span><br /><strong>{data.request.units}</strong></p>
              <p><span className="text-muted dark:text-aubergine-200">Needed by</span><br /><strong>{formatDate(data.request.neededBy, { hour: 'numeric', minute: '2-digit' })}</strong></p>
              <p><span className="text-muted dark:text-aubergine-200">Patient</span><br /><strong>{data.request.patientName || 'Not specified'}</strong></p>
            </div>
          </Card>

          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">Donor activity</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink dark:text-white">Responses ({data.responses.length})</h2>
              </div>
            </div>
            {!data.responses.length ? (
              <EmptyState title="No donor responses yet" description="Donor responses will appear here when someone offers to help." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {data.responses.map((response) => {
                  const donor = response.donor || {};
                  const donorId = responseDonorId(response);
                  return (
                    <Card key={donorId} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-ink dark:text-white">{donor.name || 'BloodLink donor'}</h3>
                          <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                            {[donor.bloodGroup, donor.city].filter(Boolean).join(' · ') || 'Donor details'}
                          </p>
                        </div>
                        <Badge variant={response.status}>{response.status}</Badge>
                      </div>
                      {response.message && <p className="mt-4 text-sm text-ink dark:text-aubergine-50">{response.message}</p>}
                      <p className="mt-3 text-xs text-muted dark:text-aubergine-200">Responded {formatDate(response.date)}</p>
                      {response.status === 'accepted' && donor.phone && (
                        <a href={`tel:${donor.phone}`} className="mt-3 inline-block text-sm font-semibold text-crimson-700 hover:underline dark:text-red-300">
                          Call donor
                        </a>
                      )}
                      {response.status === 'pending' && data.request.status === 'open' && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button size="sm" loading={actionLoading} onClick={() => updateResponse(donorId, 'accepted')}>Accept</Button>
                          <Button size="sm" variant="secondary" loading={actionLoading} onClick={() => updateResponse(donorId, 'declined')}>Decline</Button>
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
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {acceptedResponses.map((response) => {
            const donorId = responseDonorId(response);
            const checked = selectedDonors.includes(donorId);
            return (
              <label key={donorId} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3 dark:border-aubergine-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => setSelectedDonors((current) => checked ? current.filter((value) => value !== donorId) : [...current, donorId])}
                  className="h-4 w-4 accent-crimson-700"
                />
                <span className="text-sm font-medium text-ink dark:text-white">{response.donor?.name || 'BloodLink donor'}</span>
              </label>
            );
          })}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button loading={actionLoading} disabled={!selectedDonors.length} onClick={fulfillRequest}>Confirm</Button>
        </div>
      </Modal>
    </section>
  );
};

export default RequesterRequestDetails;
