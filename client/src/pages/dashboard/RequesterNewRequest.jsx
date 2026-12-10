import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
          <div role="alert" className="mb-5 rounded-xl border border-crimson-600/20 bg-crimson-50 px-4 py-3 text-sm text-crimson-700 dark:bg-crimson-700/20 dark:text-red-200">
            <p>{apiError}</p>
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
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Patient name" name="patientName" value={values.patientName} onChange={handleChange} error={errors.patientName} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Blood group" name="bloodGroup" value={values.bloodGroup} onChange={handleChange} error={errors.bloodGroup} required>
              <option value="">Select blood group</option>
              {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
            </Select>
            <Input label="Units needed" name="units" type="number" min="1" step="1" value={values.units} onChange={handleChange} error={errors.units} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Urgency" name="urgency" value={values.urgency} onChange={handleChange} error={errors.urgency} required>
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
              <option value="critical">Critical</option>
            </Select>
            <Input label="Needed by" name="neededBy" type="datetime-local" min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} value={values.neededBy} onChange={handleChange} error={errors.neededBy} required />
          </div>
          <Input label="Hospital" name="hospital" value={values.hospital} onChange={handleChange} error={errors.hospital} required />
          <Input label="City" name="city" autoComplete="address-level2" value={values.city} onChange={handleChange} error={errors.city} required />
          <Button type="submit" loading={loading} className="w-full sm:w-auto">Create request</Button>
        </form>
      </Card>
    </section>
  );
};

export default RequesterNewRequest;
