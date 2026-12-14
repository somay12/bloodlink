import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarClock, Droplet, MapPin } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import dashboardService from '../../services/dashboardService.js';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const initialValues = {
  patientName: '',
  bloodGroup: '',
  units: '1',
  urgency: 'normal',
  hospital: '',
  city: '',
  neededBy: '',
};

const RequesterNewRequest = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [apiErrors, setApiErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const isDirty = Object.keys(initialValues).some((key) => values[key] !== initialValues[key]);

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: '' }));
    setApiError('');
    setApiErrors([]);
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.patientName.trim()) nextErrors.patientName = 'Patient name is required.';
    if (!bloodGroups.includes(values.bloodGroup)) nextErrors.bloodGroup = 'Choose a blood group.';
    if (!Number.isInteger(Number(values.units)) || Number(values.units) < 1) nextErrors.units = 'Enter at least one unit.';
    if (!['normal', 'urgent', 'critical'].includes(values.urgency)) nextErrors.urgency = 'Choose an urgency.';
    if (!values.hospital.trim()) nextErrors.hospital = 'Hospital is required.';
    if (!values.city.trim()) nextErrors.city = 'City is required.';
    const neededBy = new Date(values.neededBy);
    if (!values.neededBy || Number.isNaN(neededBy.getTime()) || neededBy <= new Date()) {
      nextErrors.neededBy = 'Choose a date and time in the future.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitRequest = async (payload) => {
    setApiError('');
    setLoading(true);
    try {
      await dashboardService.createRequest(payload);
      toast({ message: 'Your blood request has been created.', type: 'success' });
      navigate('/dashboard/requests', { replace: true });
    } catch (requestError) {
      const responseData = requestError.response?.data;
      const validationErrors = Array.isArray(responseData?.errors) ? responseData.errors : [];
      const fieldErrors = validationErrors.filter((item) => item?.path && item?.msg);
      setErrors(Object.fromEntries(fieldErrors.map(({ path, msg }) => [path, msg])));
      setApiErrors(validationErrors.map((item) => ({
        path: typeof item?.path === 'string' ? item.path : '',
        message: typeof item?.msg === 'string' ? item.msg : String(item?.msg || 'Invalid value'),
      })));
      const status = requestError.response?.status;
      const message =
        responseData?.message ||
        (status
          ? `Request failed with status ${status}.`
          : requestError.message || 'The request could not be completed.');
      setApiError(message);
      toast({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    submitRequest({
      patientName: values.patientName.trim(),
      bloodGroup: values.bloodGroup,
      units: Number(values.units),
      urgency: values.urgency,
      hospital: values.hospital.trim(),
      city: values.city.trim(),
      neededBy: new Date(values.neededBy).toISOString(),
    });
  };

  return (
    <section className="mx-auto max-w-3xl">
      <DashboardPageHeader title="Create a blood request" description="Share the details donors need to understand the request." />
      <Card className="p-5 sm:p-8">
        {apiError && (
            <div role="alert" className="mb-5 rounded-2xl border border-crimson-600/20 bg-crimson-50 px-4 py-3 text-sm text-crimson-700 dark:bg-crimson-700/20 dark:text-crimson-200">
              <p className="flex items-start gap-2"><AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{apiError}</p>
            {apiErrors.length > 0 && (
              <ul className="mt-2 list-inside list-disc space-y-1">
                {apiErrors.map((item, index) => (
                  <li key={`${item.path}-${index}`}>
                    {item.path && <strong>{item.path}: </strong>}
                    {item.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <form id="new-request-form" onSubmit={handleSubmit} className="space-y-7">
          <section aria-labelledby="patient-details-title" className="space-y-4">
            <div className="flex items-start gap-3 border-b border-line pb-3 dark:border-aubergine-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700 dark:bg-crimson-900/35 dark:text-crimson-200"><Droplet size={17} aria-hidden="true" /></span>
              <div><h2 id="patient-details-title" className="font-serif text-lg font-semibold text-ink dark:text-aubergine-50">Patient details</h2><p className="text-xs text-muted dark:text-aubergine-200">Tell donors who the request is for.</p></div>
            </div>
            <Input label="Patient name" name="patientName" value={values.patientName} onChange={handleChange} error={errors.patientName} helperText="This helps identify the request when donors respond." required />
          </section>
          <section aria-labelledby="blood-details-title" className="space-y-4">
            <div className="flex items-start gap-3 border-b border-line pb-3 dark:border-aubergine-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-light text-ink dark:bg-gold-dark/15 dark:text-gold-dark"><CalendarClock size={17} aria-hidden="true" /></span>
              <div><h2 id="blood-details-title" className="font-serif text-lg font-semibold text-ink dark:text-aubergine-50">Blood and timing</h2><p className="text-xs text-muted dark:text-aubergine-200">Set the requested group, amount, urgency, and deadline.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Blood group" name="bloodGroup" value={values.bloodGroup} onChange={handleChange} error={errors.bloodGroup} required>
                <option value="">Select blood group</option>
                {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
              </Select>
              <Input label="Units needed" name="units" type="number" min="1" step="1" value={values.units} onChange={handleChange} error={errors.units} helperText="Enter the number of units required." required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Urgency" name="urgency" value={values.urgency} onChange={handleChange} error={errors.urgency} required>
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="critical">Critical</option>
              </Select>
              <Input label="Needed by" name="neededBy" type="datetime-local" min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} value={values.neededBy} onChange={handleChange} error={errors.neededBy} helperText="Choose a future date and time." required />
            </div>
          </section>
          <section aria-labelledby="hospital-details-title" className="space-y-4">
            <div className="flex items-start gap-3 border-b border-line pb-3 dark:border-aubergine-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-gold dark:bg-aubergine-800"><MapPin size={17} aria-hidden="true" /></span>
              <div><h2 id="hospital-details-title" className="font-serif text-lg font-semibold text-ink dark:text-aubergine-50">Where to donate</h2><p className="text-xs text-muted dark:text-aubergine-200">Provide the hospital and city for local matching.</p></div>
            </div>
            <Input label="Hospital" name="hospital" value={values.hospital} onChange={handleChange} error={errors.hospital} required />
            <Input label="City" name="city" autoComplete="address-level2" value={values.city} onChange={handleChange} error={errors.city} required />
          </section>
          {!isDirty && <Button type="submit" loading={loading} className="w-full sm:w-auto">Create request</Button>}
        </form>
      </Card>
      {isDirty && (
        <div className="fixed bottom-4 left-4 right-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-white/95 p-3 shadow-warm-lg backdrop-blur-xl dark:border-gold-dark/30 dark:bg-aubergine-900/95 sm:left-6 sm:right-6 sm:p-4 md:left-[calc(var(--dashboard-sidebar-width)+1rem)] md:right-8">
          <p className="text-sm font-medium text-ink dark:text-aubergine-50">Request details are in progress</p>
          <Button type="submit" form="new-request-form" loading={loading}><span className="hidden sm:inline">Create blood request</span><span className="sm:hidden">Create request</span></Button>
        </div>
      )}
    </section>
  );
};

export default RequesterNewRequest;
