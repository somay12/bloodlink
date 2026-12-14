import { useMemo, useState } from 'react';
import { CalendarClock, HeartHandshake, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';
import formatDate from '../../utils/formatDate.js';

const PAGE_SIZE = 10;

const AdminRequests = () => {
  const { toast } = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [workingId, setWorkingId] = useState(null);
  const [confirmRequest, setConfirmRequest] = useState(null);
  const fetchRequests = useMemo(
    () => () => adminService.requests({ status: status || undefined, page, limit: PAGE_SIZE }),
    [status, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchRequests, [fetchRequests]);
  const requests = data?.requests || [];
  const pages = Math.max(1, data?.pages || 1);
  const pageNumbers = [...new Set([1, page - 1, page, page + 1, pages].filter((value) => value >= 1 && value <= pages))].sort((a, b) => a - b);

  const closeRequest = async (requestId) => {
    setWorkingId(requestId);
    try {
      await adminService.closeRequest(requestId);
      toast({ message: 'Request closed.', type: 'success' });
      setConfirmRequest(null);
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not close the request.', type: 'error' });
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <section>
      <DashboardPageHeader title="Manage requests" description="Review all blood requests and close those that are no longer active." />
      <DashboardToolbar count={!loading ? data?.total ?? 0 : undefined} countLabel="requests">
        <Select label="Request status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="closed">Closed</option>
        </Select>
        {status && <Button type="button" variant="ghost" onClick={() => { setStatus(''); setPage(1); }}><X size={15} aria-hidden="true" /> Clear filter</Button>}
      </DashboardToolbar>
      {loading ? (
        <div className="space-y-3" aria-label="Loading requests">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-24" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !requests.length ? (
        <DashboardEmptyState
          title="No requests found"
          description="Requests matching this status will appear here."
          action={status
            ? <Button variant="secondary" onClick={() => { setStatus(''); setPage(1); }}>Clear status filter</Button>
            : <Button as={Link} to="/dashboard/admin" variant="secondary">Back to overview</Button>}
        />
      ) : (
        <>
          <div className="grid gap-3">
            {requests.map((request) => (
              <Card key={request._id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={request.status} />
                    <Badge variant={request.urgency}>{request.urgency}</Badge>
                  </div>
                  <h2 className="mt-3 font-semibold text-ink dark:text-aubergine-50">{request.hospital}</h2>
                  <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                    {request.bloodGroup} · {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted dark:text-aubergine-200">
                    <span className="inline-flex items-center gap-1.5"><CalendarClock size={14} className="text-gold" aria-hidden="true" />Needed by {formatDate(request.neededBy)}</span>
                    <span className="inline-flex items-center gap-1.5"><HeartHandshake size={14} className="text-crimson-700 dark:text-crimson-300" aria-hidden="true" />{request.responses?.length || 0} responses</span>
                  </p>
                </div>
                {request.status === 'open' && (
                  <Button variant="danger" size="sm" onClick={() => setConfirmRequest(request)}>
                    Close request
                  </Button>
                )}
              </Card>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted dark:text-aubergine-200">Page {data?.page || page} of {pages} · {data?.total || 0} requests</p>
            <div className="flex flex-wrap items-center gap-1">
              <Button size="sm" className="min-h-11" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
              {pageNumbers.map((pageNumber, index) => (
                <span key={pageNumber} className="flex items-center gap-1">
                  {index > 0 && pageNumber - pageNumbers[index - 1] > 1 && <span className="px-1 text-muted" aria-hidden="true">…</span>}
                  <Button size="sm" className="min-h-11 min-w-11 px-2" variant={page === pageNumber ? 'primary' : 'secondary'} aria-current={page === pageNumber ? 'page' : undefined} aria-label={`Go to page ${pageNumber}`} onClick={() => setPage(pageNumber)}>
                    {pageNumber}
                  </Button>
                </span>
              ))}
              <Button size="sm" className="min-h-11" variant="secondary" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}>Next</Button>
            </div>
          </div>
        </>
      )}
      <Modal
        open={Boolean(confirmRequest)}
        onClose={() => {
          if (!workingId) setConfirmRequest(null);
        }}
        title="Close this request?"
      >
        <p className="text-sm leading-6 text-muted dark:text-aubergine-200">
          Close the request for {confirmRequest?.hospital || 'this hospital'}? Donors will no longer be able to respond.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" disabled={Boolean(workingId)} onClick={() => setConfirmRequest(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={workingId === confirmRequest?._id}
            onClick={() => confirmRequest && closeRequest(confirmRequest._id)}
          >
            Close request
          </Button>
        </div>
      </Modal>
    </section>
  );
};

export default AdminRequests;
