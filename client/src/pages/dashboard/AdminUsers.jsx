import { useMemo, useState } from 'react';
import { BadgeCheck, Ban, Check, ShieldOff, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Input from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar, DataTable, InitialAvatar, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useAuth from '../../hooks/useAuth.js';
import useDebounce from '../../hooks/useDebounce.js';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';

const PAGE_SIZE = 10;

const AdminUsers = () => {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [queryInput, setQueryInput] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [confirmUser, setConfirmUser] = useState(null);
  const [workingId, setWorkingId] = useState(null);
  const query = useDebounce(queryInput);
  const fetchUsers = useMemo(
    () => () => adminService.users({ q: query.trim() || undefined, role: role || undefined, page, limit: PAGE_SIZE }),
    [query, role, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchUsers, [fetchUsers]);
  const users = data?.users || [];
  const pages = Math.max(1, data?.pages || 1);
  const pageNumbers = [...new Set([1, page - 1, page, page + 1, pages].filter((value) => value >= 1 && value <= pages))].sort((a, b) => a - b);

  const toggleVerification = async (target) => {
    setWorkingId(target._id);
    try {
      await adminService.verifyUser(target._id);
      toast({ message: target.isVerified ? 'User verification removed.' : 'User verified.', type: 'success' });
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not update verification.', type: 'error' });
    } finally {
      setWorkingId(null);
    }
  };

  const toggleBlock = async () => {
    if (!confirmUser) return;
    setWorkingId(confirmUser._id);
    try {
      const wasBlocked = confirmUser.isBlocked;
      await adminService.toggleBlockUser(confirmUser._id);
      toast({ message: wasBlocked ? 'User unblocked.' : 'User blocked.', type: 'success' });
      setConfirmUser(null);
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not update the user status.', type: 'error' });
    } finally {
      setWorkingId(null);
    }
  };

  const canManage = (target) => (
    String(target._id) !== String(currentUser._id) && target.role !== 'admin'
  );
  const pagination = (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-sm text-muted dark:text-aubergine-200">Page {data?.page || page} of {pages} · {data?.total || 0} users</p>
      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" className="min-h-11" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
        {pageNumbers.map((pageNumber, index) => (
          <span key={pageNumber} className="flex items-center gap-1">
            {index > 0 && pageNumber - pageNumbers[index - 1] > 1 && <span className="px-1 text-muted" aria-hidden="true">…</span>}
            <Button
              size="sm"
              variant={page === pageNumber ? 'primary' : 'secondary'}
              className="min-h-11 min-w-11 px-2"
              aria-current={page === pageNumber ? 'page' : undefined}
              aria-label={`Go to page ${pageNumber}`}
              onClick={() => setPage(pageNumber)}
            >
              {pageNumber}
            </Button>
          </span>
        ))}
        <Button size="sm" className="min-h-11" variant="secondary" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}>Next</Button>
      </div>
    </div>
  );

  return (
    <section>
      <DashboardPageHeader title="Manage users" description="Review accounts, verification, and access status." />
      <DashboardToolbar count={!loading ? data?.total ?? 0 : undefined} countLabel="users">
        <div className="grid w-full gap-3 sm:grid-cols-[minmax(14rem,1fr)_14rem_auto]">
          <Input label="Search users" value={queryInput} onChange={(event) => { setQueryInput(event.target.value); setPage(1); }} placeholder="Search by name or email" />
          <Select label="Role" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
            <option value="">All roles</option>
            <option value="donor">Donor</option>
            <option value="requester">Requester</option>
            <option value="admin">Admin</option>
          </Select>
          {(queryInput || role) && (
            <Button type="button" variant="ghost" className="self-end" onClick={() => { setQueryInput(''); setRole(''); setPage(1); }}>
              <X size={15} aria-hidden="true" /> Clear filters
            </Button>
          )}
        </div>
      </DashboardToolbar>
      {loading ? (
        <div className="space-y-3" aria-label="Loading users">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-20" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !users.length ? (
        <DashboardEmptyState
          title="No users found"
          description="Try another search or role filter."
          action={queryInput || role
            ? <Button variant="secondary" onClick={() => { setQueryInput(''); setRole(''); setPage(1); }}>Clear filters</Button>
            : <Button as={Link} to="/dashboard/admin" variant="secondary">Back to overview</Button>}
        />
      ) : (
        <>
          <DataTable
            caption="BloodLink users"
            rows={users}
            tableClassName="min-w-[48rem]"
            columns={[
              {
                key: 'name',
                label: 'Name',
                render: (target) => (
                  <span className="flex items-center gap-3 font-medium">
                    <InitialAvatar name={target.name} className="h-9 w-9 text-xs" />
                    {target.name}
                  </span>
                ),
              },
              {
                key: 'role',
                label: 'Role',
                render: (target) => <span className="capitalize text-muted dark:text-aubergine-200">{target.role}</span>,
              },
              {
                key: 'status',
                label: 'Status',
                render: (target) => (
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={target.isVerified ? 'approved' : 'pending'} label={target.isVerified ? 'Verified' : 'Unverified'} />
                    {target.isBlocked && <StatusBadge status="rejected" label="Blocked" />}
                  </div>
                ),
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (target) => canManage(target) ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" loading={workingId === target._id} onClick={() => toggleVerification(target)}>{target.isVerified ? <ShieldOff size={15} aria-hidden="true" /> : <BadgeCheck size={15} aria-hidden="true" />}{target.isVerified ? 'Unverify' : 'Verify'}</Button>
                    <Button size="sm" variant={target.isBlocked ? 'secondary' : 'danger'} onClick={() => setConfirmUser(target)}>{target.isBlocked ? <Check size={15} aria-hidden="true" /> : <Ban size={15} aria-hidden="true" />}{target.isBlocked ? 'Unblock' : 'Block'}</Button>
                  </div>
                ) : <span className="text-xs text-muted dark:text-aubergine-200">Protected account</span>,
              },
            ]}
          />
          {pagination}
        </>
      )}
      <Modal open={Boolean(confirmUser)} onClose={() => setConfirmUser(null)} title={confirmUser?.isBlocked ? 'Unblock this user?' : 'Block this user?'}>
        <p className="text-sm text-muted dark:text-aubergine-200">
          {confirmUser?.isBlocked
            ? `Restore access for ${confirmUser?.name}?`
            : `${confirmUser?.name} will no longer be able to access their account.`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmUser(null)}>Cancel</Button>
          <Button variant={confirmUser?.isBlocked ? 'primary' : 'danger'} loading={workingId === confirmUser?._id} onClick={toggleBlock}>
            {confirmUser?.isBlocked ? 'Unblock user' : 'Block user'}
          </Button>
        </div>
      </Modal>
    </section>
  );
};

export default AdminUsers;
