import { useMemo, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Select from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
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
  const fetchRequests = useMemo(
    () => () => adminService.requests({ status: status || undefined, page, limit: PAGE_SIZE }),
    [status, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchRequests, [fetchRequests]);
  const requests = data?.requests || [];
  const pages = Math.max(1, data?.pages || 1);

  const closeRequest = async (requestId) => {
    setWorkingId(requestId);
    try {
      await adminService.closeRequest(requestId);
      toast({ message: 'Request closed.', type: 'success' });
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
      <Card className="mb-5 max-w-xs p-4">
        <Select label="Request status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="closed">Closed</option>
        </Select>
      </Card>
      {loading ? (
        <div className="space-y-3" aria-label="Loading requests">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-24" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !requests.length ? (
        <EmptyState title="No requests found" description="Requests matching this status will appear here." />
      ) : (
        <>
          <div className="grid gap-3">
            {requests.map((request) => (
              <Card key={request._id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={request.status}>{request.status}</Badge>
                    <Badge variant={request.urgency}>{request.urgency}</Badge>
                  </div>
                  <h2 className="mt-3 font-semibold text-ink dark:text-white">{request.hospital}</h2>
                  <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                    {request.bloodGroup} · {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
                  </p>
                  <p className="mt-1 text-xs text-muted dark:text-aubergine-200">
                    Needed by {formatDate(request.neededBy)} · {request.responses?.length || 0} responses
                  </p>
                </div>
                {request.status === 'open' && (
                  <Button variant="danger" size="sm" loading={workingId === request._id} onClick={() => closeRequest(request._id)}>
                    Close request
                  </Button>
                )}
              </Card>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted dark:text-aubergine-200">Page {data?.page || page} of {pages} · {data?.total || 0} requests</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}>Next</Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default AdminRequests;
