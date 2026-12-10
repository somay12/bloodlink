import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import AuthPanel from '../components/layout/AuthPanel.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const initialValues = {
  role: 'donor',
  name: '',
  email: '',
  password: '',
  phone: '',
  city: '',
  state: '',
  bloodGroup: '',
  dob: '',
  weight: '',
};

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [event.target.name]: '' }));
    setError('');
  };

  const validate = () => {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (values.password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (!['donor', 'requester'].includes(values.role)) errors.role = 'Choose a valid account type.';

    if (values.role === 'donor') {
      if (!bloodGroups.includes(values.bloodGroup)) errors.bloodGroup = 'Choose a blood group.';
      if (!values.dob) {
        errors.dob = 'Date of birth is required for donor registration.';
      } else if (new Date(`${values.dob}T00:00:00`) > new Date()) {
        errors.dob = 'Date of birth cannot be in the future.';
      }
      const weight = Number(values.weight);
      if (!values.weight || !Number.isFinite(weight) || weight < 30 || weight > 250) {
        errors.weight = 'Enter a weight between 30 and 250 kg.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validate()) return;

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
      ...(values.phone.trim() ? { phone: values.phone.trim() } : {}),
      ...(values.city.trim() ? { city: values.city.trim() } : {}),
      ...(values.state.trim() ? { state: values.state.trim() } : {}),
      ...(values.role === 'donor'
        ? {
            bloodGroup: values.bloodGroup,
            dob: values.dob,
            weight: Number(values.weight),
          }
        : {}),
    };

    setLoading(true);
    try {
      await register(payload);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      const validationErrors = requestError.response?.data?.errors || [];
      setFieldErrors(
        Object.fromEntries(validationErrors.map(({ path, msg }) => [path, msg]))
      );
      setError(
        requestError.response?.data?.message || 'We could not create your account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-5xl gap-6 py-4 md:grid-cols-2 md:items-stretch md:gap-8">
      <div className="flex flex-col justify-center py-4 md:px-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700 dark:text-red-300">
          Be part of the link
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ink dark:text-white">
          Create an account
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted dark:text-aubergine-200">
          Join as a donor or requester.
        </p>
        <Card className="mt-7 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200">
                {error}
              </p>
            )}

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink dark:text-white">
                I want to join as
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['donor', 'Donor', 'I can give blood'],
                  ['requester', 'Requester', 'I need help finding blood'],
                ].map(([role, title, description]) => (
                  <label
                    key={role}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      values.role === role
                        ? 'border-crimson-600 bg-crimson-50/70 ring-1 ring-crimson-600/20 dark:bg-crimson-700/20'
                        : 'border-line bg-white hover:bg-cream dark:border-aubergine-700 dark:bg-aubergine-900'
                    } focus-within:ring-2 focus-within:ring-crimson-600 focus-within:ring-offset-2 focus-within:ring-offset-ivory dark:focus-within:ring-offset-aubergine-950`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role}
                      checked={values.role === role}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="block text-sm font-semibold text-ink dark:text-white">{title}</span>
                    <span className="mt-1 block text-xs text-muted dark:text-aubergine-200">
                      {description}
                    </span>
                  </label>
                ))}
              </div>
              {fieldErrors.role && (
                <p className="mt-1.5 text-sm text-crimson-700 dark:text-red-300" role="alert">
                  {fieldErrors.role}
                </p>
              )}
            </fieldset>

            <Input
              label="Full name"
              name="name"
              autoComplete="name"
              value={values.name}
              onChange={handleChange}
              error={fieldErrors.name}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              error={fieldErrors.email}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                value={values.password}
                onChange={handleChange}
                error={fieldErrors.password}
                required
                className="pr-20"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-8 rounded-md px-2 py-1 text-xs font-semibold text-crimson-700 hover:bg-crimson-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-red-300 dark:hover:bg-aubergine-800"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <Input
              label="Phone (optional)"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={handleChange}
              error={fieldErrors.phone}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="City"
                name="city"
                autoComplete="address-level2"
                value={values.city}
                onChange={handleChange}
                error={fieldErrors.city}
              />
              <Input
                label="State"
                name="state"
                autoComplete="address-level1"
                value={values.state}
                onChange={handleChange}
                error={fieldErrors.state}
              />
            </div>

            {values.role === 'donor' && (
              <div className="space-y-4 border-t border-line pt-4 dark:border-aubergine-700">
                <Select
                  label="Blood group"
                  name="bloodGroup"
                  value={values.bloodGroup}
                  onChange={handleChange}
                  error={fieldErrors.bloodGroup}
                  required
                >
                  <option value="">Select your blood group</option>
                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </Select>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Date of birth"
                    name="dob"
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={values.dob}
                    onChange={handleChange}
                    error={fieldErrors.dob}
                    required
                  />
                  <Input
                    label="Weight (kg)"
                    name="weight"
                    type="number"
                    min="30"
                    max="250"
                    step="0.1"
                    inputMode="decimal"
                    value={values.weight}
                    onChange={handleChange}
                    error={fieldErrors.weight}
                    required
                  />
                </div>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full">
              Create account
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted dark:text-aubergine-200">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-crimson-700 hover:underline dark:text-red-300">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
      <AuthPanel mode="register" />
    </section>
  );
};

export default Register;
