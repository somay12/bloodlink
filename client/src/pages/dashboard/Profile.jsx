import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import Button from '../../components/ui/Button.jsx';
import { DashboardEmptyState, DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const emptyProfile = { name: '', phone: '', city: '', state: '', dob: '', weight: '', bloodGroup: '' };
const inputDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};
const profileFormValues = (profile) => ({
  name: profile.name || '',
  phone: profile.phone || '',
  city: profile.city || '',
  state: profile.state || '',
  dob: inputDate(profile.dob),
  weight: profile.weight ?? '',
  bloodGroup: profile.bloodGroup || '',
});

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const { data: profile, loading, error, refetch } = useFetch(dashboardService.getProfile, []);
  const [values, setValues] = useState(emptyProfile);
  const [profileInitialized, setProfileInitialized] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setValues(profileFormValues(profile));
    setProfileInitialized(true);
  }, [profile]);
  const savedValues = profile ? profileFormValues(profile) : emptyProfile;
  const profileDirty = Boolean(profile && profileInitialized) && Object.keys(emptyProfile).some(
    (field) => String(values[field] ?? '') !== String(savedValues[field] ?? '')
  );

  const validateProfile = () => {
    const next = {};
    if (!values.name.trim()) next.name = 'Name is required.';
    if (values.dob && new Date(values.dob) > new Date()) next.dob = 'Date of birth cannot be in the future.';
    if (values.weight !== '' && (!Number.isFinite(Number(values.weight)) || Number(values.weight) < 30 || Number(values.weight) > 250)) {
      next.weight = 'Weight must be between 30 and 250 kg.';
    }
    if (values.bloodGroup && !bloodGroups.includes(values.bloodGroup)) next.bloodGroup = 'Choose a valid blood group.';
    setProfileErrors(next);
    return Object.keys(next).length === 0;
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    if (!validateProfile()) return;
    setSavingProfile(true);
    try {
      const payload = {
        name: values.name.trim(),
        phone: values.phone.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        dob: values.dob || undefined,
        weight: values.weight === '' ? undefined : Number(values.weight),
      };
      if (user.role === 'donor') {
        payload.bloodGroup = values.bloodGroup || undefined;
      }
      const updated = await dashboardService.updateProfile(payload);
      updateUser(updated);
      toast({ message: 'Profile updated successfully.', type: 'success' });
      refetch();
    } catch (saveError) {
      const validationErrors = saveError.response?.data?.errors || [];
      setProfileErrors(Object.fromEntries(validationErrors.map(({ path, msg }) => [path, msg])));
      toast({ message: saveError.response?.data?.message || 'Could not update your profile.', type: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    const next = {};
    if (!password.currentPassword) next.currentPassword = 'Enter your current password.';
    if (password.newPassword.length < 8) next.newPassword = 'New password must be at least 8 characters.';
    setPasswordErrors(next);
    if (Object.keys(next).length) return;

    setSavingPassword(true);
    try {
      await dashboardService.updatePassword(password);
      setPassword({ currentPassword: '', newPassword: '' });
      toast({ message: 'Password changed successfully.', type: 'success' });
    } catch (saveError) {
      const validationErrors = saveError.response?.data?.errors || [];
      setPasswordErrors(Object.fromEntries(validationErrors.map(({ path, msg }) => [path, msg])));
      toast({ message: saveError.response?.data?.message || 'Could not change your password.', type: 'error' });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl">
      <DashboardPageHeader title="Account profile" description="Keep your contact and personal details up to date." />
      {loading ? (
        <div className="space-y-5" aria-label="Loading profile">
          <Skeleton className="h-24" />
          <Skeleton className="h-96" />
          <Skeleton className="h-64" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !profile ? (
        <DashboardEmptyState
          title="Profile unavailable"
          description="Your account information could not be loaded."
          action={<Button variant="secondary" onClick={refetch}>Reload profile</Button>}
        />
      ) : (
        <div className="space-y-6">
          <Card className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-cream/70 p-5 dark:bg-aubergine-800/70 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-crimson-700 dark:text-crimson-300">Signed-in account</p>
                <p className="mt-2 font-serif text-xl font-semibold text-ink dark:text-aubergine-50">{profile.name}</p>
                <p className="mt-1 text-sm text-muted dark:text-aubergine-200">{profile.email}</p>
              </div>
              <span className="rounded-full border border-gold/40 bg-gold-light px-3 py-1.5 text-xs font-semibold capitalize text-ink dark:border-gold-dark/40 dark:bg-gold-dark/15 dark:text-gold-dark">
                {profile.role}
              </span>
            </div>
            <p className="px-5 py-3 text-xs text-muted dark:text-aubergine-200 sm:px-6">Member since {formatDate(profile.createdAt)}</p>
          </Card>
          <Card className="p-5 sm:p-7">
            <div className="mb-5 border-b border-line pb-4 dark:border-aubergine-700">
              <h2 className="font-serif text-2xl font-semibold text-ink dark:text-aubergine-50">Personal details</h2>
              <p className="mt-1 text-sm text-muted dark:text-aubergine-200">Update the information used to keep your BloodLink account current.</p>
            </div>
            <form id="profile-details-form" onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" name="name" value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} error={profileErrors.name} required />
              <Input label="Phone" name="phone" type="tel" value={values.phone} onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))} error={profileErrors.phone} />
              <Input label="City" name="city" value={values.city} onChange={(event) => setValues((current) => ({ ...current, city: event.target.value }))} error={profileErrors.city} />
              <Input label="State" name="state" value={values.state} onChange={(event) => setValues((current) => ({ ...current, state: event.target.value }))} error={profileErrors.state} />
              {user.role === 'donor' && (
                <>
                  <Input label="Date of birth" name="dob" type="date" max={new Date().toISOString().slice(0, 10)} value={values.dob} onChange={(event) => setValues((current) => ({ ...current, dob: event.target.value }))} error={profileErrors.dob} helperText="Used to provide general eligibility guidance." />
                  <Input label="Weight (kg)" name="weight" type="number" min="30" max="250" step="0.1" value={values.weight} onChange={(event) => setValues((current) => ({ ...current, weight: event.target.value }))} error={profileErrors.weight} />
                  <Select label="Blood group" name="bloodGroup" value={values.bloodGroup} onChange={(event) => setValues((current) => ({ ...current, bloodGroup: event.target.value }))} error={profileErrors.bloodGroup}>
                    <option value="">Select blood group</option>
                    {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
                  </Select>
                </>
              )}
            </form>
          </Card>
          <Card className="p-5 sm:p-7">
            <div className="mb-5 border-b border-line pb-4 dark:border-aubergine-700">
              <h2 className="font-serif text-2xl font-semibold text-ink dark:text-aubergine-50">Change password</h2>
              <p className="mt-1 text-sm text-muted dark:text-aubergine-200">Choose a strong password with at least 8 characters.</p>
            </div>
            <form onSubmit={changePassword} className="grid gap-4 sm:grid-cols-2">
              <Input label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))} error={passwordErrors.currentPassword} required />
              <Input label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} value={password.newPassword} onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))} error={passwordErrors.newPassword} required />
              <div className="sm:col-span-2">
                <Button type="submit" variant="secondary" loading={savingPassword}>Update password</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
      {!loading && !error && profileDirty && (
        <div className="fixed bottom-4 left-4 right-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-white/95 p-3 shadow-warm-lg backdrop-blur-xl dark:border-gold-dark/30 dark:bg-aubergine-900/95 sm:left-6 sm:right-6 sm:p-4 md:left-[calc(var(--dashboard-sidebar-width)+1rem)] md:right-8">
          <p className="flex items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50">
            <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
            Unsaved profile changes
          </p>
          <Button type="submit" form="profile-details-form" loading={savingProfile}><span className="hidden sm:inline">Save profile changes</span><span className="sm:hidden">Save changes</span></Button>
        </div>
      )}
    </section>
  );
};

export default Profile;
