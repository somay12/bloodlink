import { useState } from 'react';
import { CalendarDays, Clock3, MapPin, Pencil, Plus, Trash2, UserRound, UsersRound } from 'lucide-react';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar } from '../../components/dashboard/DashboardUI.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Input from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useFetch from '../../hooks/useFetch.js';
import adminService from '../../services/adminService.js';
import formatDate from '../../utils/formatDate.js';

const blankCamp = { title: '', organizer: '', venue: '', city: '', date: '', timeSlot: '' };
const campDateInput = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};
const campDateBlock = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: '--', month: 'Date' };
  const parts = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).formatToParts(date);
  return {
    day: parts.find((part) => part.type === 'day')?.value || '--',
    month: parts.find((part) => part.type === 'month')?.value || 'Date',
  };
};

const AdminCamps = () => {
  const { toast } = useToast();
  const { data, loading, error, refetch } = useFetch(() => adminService.camps(), []);
  const camps = data || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState(null);
  const [deleteCamp, setDeleteCamp] = useState(null);
  const [values, setValues] = useState(blankCamp);
  const [errors, setErrors] = useState({});
  const [working, setWorking] = useState(false);

  const beginCreate = () => {
    setEditingCamp(null);
    setValues(blankCamp);
    setErrors({});
    setModalOpen(true);
  };

  const beginEdit = (camp) => {
    setEditingCamp(camp);
    setValues({
      title: camp.title || '',
      organizer: camp.organizer || '',
      venue: camp.venue || '',
      city: camp.city || '',
      date: campDateInput(camp.date),
      timeSlot: camp.timeSlot || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const submitCamp = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    for (const field of Object.keys(blankCamp)) {
      if (!values[field].trim()) nextErrors[field] = 'This field is required.';
    }
    if (values.date && new Date(values.date) < new Date(new Date().toDateString())) {
      nextErrors.date = 'Camp date cannot be in the past.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setWorking(true);
    try {
      const payload = { ...values, date: new Date(`${values.date}T12:00:00`).toISOString() };
      if (editingCamp) await adminService.updateCamp(editingCamp._id, payload);
      else await adminService.createCamp(payload);
      toast({ message: editingCamp ? 'Camp updated.' : 'Camp created.', type: 'success' });
      setModalOpen(false);
      refetch();
    } catch (actionError) {
      const validationErrors = actionError.response?.data?.errors || [];
      setErrors(Object.fromEntries(validationErrors.map(({ path, msg }) => [path, msg])));
      toast({ message: actionError.response?.data?.message || 'Could not save this camp.', type: 'error' });
    } finally {
      setWorking(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteCamp) return;
    setWorking(true);
    try {
      await adminService.deleteCamp(deleteCamp._id);
      toast({ message: 'Camp deleted.', type: 'success' });
      setDeleteCamp(null);
      refetch();
    } catch (actionError) {
      toast({ message: actionError.response?.data?.message || 'Could not delete this camp.', type: 'error' });
    } finally {
      setWorking(false);
    }
  };

  return (
    <section>
      <DashboardPageHeader
        title="Manage camps"
        description="Create and maintain upcoming community blood donation camps."
        action={<Button onClick={beginCreate}><Plus size={17} aria-hidden="true" /> Create camp</Button>}
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading camps">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-64" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !camps.length ? (
        <DashboardEmptyState title="No upcoming camps" description="Create a camp to share it with donors." action={<Button onClick={beginCreate}><Plus size={17} aria-hidden="true" /> Create camp</Button>} />
      ) : (
        <>
        <DashboardToolbar count={camps.length} countLabel={camps.length === 1 ? 'camp' : 'camps'}>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50"><CalendarDays size={16} className="text-gold" aria-hidden="true" /> Community schedule</span>
        </DashboardToolbar>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {camps.map((camp) => (
            <Card key={camp._id} className="flex flex-col p-5 transition hover:-translate-y-0.5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-[4.25rem] w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-crimson-50 text-crimson-800 ring-1 ring-crimson-700/10 dark:bg-crimson-900/35 dark:text-crimson-200">
                  <span className="font-serif text-2xl font-semibold leading-none tabular-nums">{campDateBlock(camp.date).day}</span>
                  <span className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wide">{campDateBlock(camp.date).month}</span>
                </div>
                <div className="min-w-0 pt-1">
                  <p className="text-xs text-muted dark:text-aubergine-200">{formatDate(camp.date)}</p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{camp.title}</h2>
                </div>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="text-xs text-muted dark:text-aubergine-200">Organizer</dt><dd className="mt-1 flex items-center gap-2 font-medium text-ink dark:text-aubergine-50"><UserRound size={14} className="text-gold" aria-hidden="true" />{camp.organizer}</dd></div>
                <div><dt className="text-xs text-muted dark:text-aubergine-200">Venue</dt><dd className="mt-1 flex items-center gap-2 font-medium text-ink dark:text-aubergine-50"><MapPin size={14} className="text-gold" aria-hidden="true" />{camp.venue}, {camp.city}</dd></div>
                <div><dt className="text-xs text-muted dark:text-aubergine-200">Time</dt><dd className="mt-1 flex items-center gap-2 font-medium text-ink dark:text-aubergine-50"><Clock3 size={14} className="text-gold" aria-hidden="true" />{camp.timeSlot}</dd></div>
              </dl>
              <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-muted dark:border-aubergine-700 dark:text-aubergine-200"><UsersRound size={14} className="text-crimson-700 dark:text-crimson-300" aria-hidden="true" />{camp.registeredDonors?.length || 0} registered</p>
              <div className="mt-auto flex gap-2 pt-5">
                <Button variant="secondary" className="flex-1" onClick={() => beginEdit(camp)}><Pencil size={15} aria-hidden="true" /> Edit</Button>
                <Button variant="danger" className="flex-1" onClick={() => setDeleteCamp(camp)}><Trash2 size={15} aria-hidden="true" /> Delete</Button>
              </div>
            </Card>
          ))}
        </div>
        </>
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingCamp ? 'Edit camp' : 'Create camp'}>
        <form onSubmit={submitCamp} className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-crimson-700 dark:text-crimson-300">Camp details</p>
          <Input label="Camp title" value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} error={errors.title} required />
          <Input label="Organizer" value={values.organizer} onChange={(event) => setValues((current) => ({ ...current, organizer: event.target.value }))} error={errors.organizer} required />
          <Input label="Venue" value={values.venue} onChange={(event) => setValues((current) => ({ ...current, venue: event.target.value }))} error={errors.venue} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="City" value={values.city} onChange={(event) => setValues((current) => ({ ...current, city: event.target.value }))} error={errors.city} required />
            <Input label="Date" type="date" min={new Date().toISOString().slice(0, 10)} value={values.date} onChange={(event) => setValues((current) => ({ ...current, date: event.target.value }))} error={errors.date} required />
          </div>
          <Input label="Time slot" placeholder="9:00 AM - 1:00 PM" value={values.timeSlot} onChange={(event) => setValues((current) => ({ ...current, timeSlot: event.target.value }))} error={errors.timeSlot} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={working}>{editingCamp ? 'Save changes' : 'Create camp'}</Button>
          </div>
        </form>
      </Modal>
      <Modal open={Boolean(deleteCamp)} onClose={() => setDeleteCamp(null)} title="Delete camp?">
        <p className="text-sm text-muted dark:text-aubergine-200">Delete {deleteCamp?.title}? This action cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteCamp(null)}>Cancel</Button>
          <Button variant="danger" loading={working} onClick={confirmDelete}>Delete camp</Button>
        </div>
      </Modal>
    </section>
  );
};

export default AdminCamps;
