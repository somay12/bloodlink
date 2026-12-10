import { useMemo, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Input from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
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
    <div className="flex items-center justify-between gap-3 pt-4">
      <p className="text-sm text-muted dark:text-aubergine-200">Page {data?.page || page} of {pages} · {data?.total || 0} users</p>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
        <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}>Next</Button>
      </div>
    </div>
  );

  return (
    <section>
      <DashboardPageHeader title="Manage users" description="Review accounts, verification, and access status." />
      <Card className="mb-5 grid gap-4 p-4 sm:grid-cols-[1fr_14rem]">
        <Input label="Search users" value={queryInput} onChange={(event) => { setQueryInput(event.target.value); setPage(1); }} placeholder="Search by name or email" />
        <Select label="Role" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
          <option value="">All roles</option>
          <option value="donor">Donor</option>
          <option value="requester">Requester</option>
          <option value="admin">Admin</option>
        </Select>
      </Card>
      {loading ? (
        <div className="space-y-3" aria-label="Loading users">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-20" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !users.length ? (
        <EmptyState title="No users found" description="Try another search or role filter." />
      ) : (
        <>
          <Card className="hidden overflow-hidden p-0 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-cream text-xs uppercase tracking-wide text-muted dark:bg-aubergine-800 dark:text-aubergine-200">
                  <tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-aubergine-800">
                  {users.map((target) => (
                    <tr key={target._id}>
                      <td className="px-5 py-4 font-medium text-ink dark:text-white">{target.name}</td>
                      <td className="px-5 py-4 capitalize text-muted dark:text-aubergine-200">{target.role}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Badge variant={target.isVerified ? 'success' : 'warning'}>{target.isVerified ? 'Verified' : 'Unverified'}</Badge>
                          {target.isBlocked && <Badge variant="critical">Blocked</Badge>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {canManage(target) ? (
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="secondary" loading={workingId === target._id} onClick={() => toggleVerification(target)}>{target.isVerified ? 'Unverify' : 'Verify'}</Button>
                            <Button size="sm" variant={target.isBlocked ? 'secondary' : 'danger'} onClick={() => setConfirmUser(target)}>{target.isBlocked ? 'Unblock' : 'Block'}</Button>
                          </div>
                        ) : <span className="text-xs text-muted dark:text-aubergine-200">Protected account</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <div className="grid gap-3 md:hidden">
            {users.map((target) => (
              <Card key={target._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-semibold text-ink dark:text-white">{target.name}</h2><p className="mt-1 text-sm capitalize text-muted dark:text-aubergine-200">{target.role}</p></div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={target.isVerified ? 'success' : 'warning'}>{target.isVerified ? 'Verified' : 'Unverified'}</Badge>
                    {target.isBlocked && <Badge variant="critical">Blocked</Badge>}
                  </div>
                </div>
                {canManage(target) && (
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="secondary" loading={workingId === target._id} onClick={() => toggleVerification(target)}>{target.isVerified ? 'Unverify' : 'Verify'}</Button>
                    <Button size="sm" variant={target.isBlocked ? 'secondary' : 'danger'} onClick={() => setConfirmUser(target)}>{target.isBlocked ? 'Unblock' : 'Block'}</Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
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
