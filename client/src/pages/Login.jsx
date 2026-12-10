import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import AuthPanel from '../components/layout/AuthPanel.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [event.target.name]: '' }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);
    try {
      await login(values);
      const returnTo = location.state?.from;
      navigate(
        returnTo
          ? `${returnTo.pathname}${returnTo.search || ''}${returnTo.hash || ''}`
          : '/dashboard',
        { replace: true }
      );
    } catch (requestError) {
      const validationErrors = requestError.response?.data?.errors || [];
      setFieldErrors(
        Object.fromEntries(validationErrors.map(({ path, msg }) => [path, msg]))
      );
      setError(
        requestError.response?.data?.message || 'We could not sign you in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-5xl gap-6 py-4 md:grid-cols-2 md:items-stretch md:gap-8">
      <div className="flex flex-col justify-center py-4 md:px-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700 dark:text-red-300">
          Welcome back
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ink dark:text-white">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted dark:text-aubergine-200">
          Access your BloodLink account.
        </p>
        <Card className="mt-7 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <p role="alert" className="rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200">
                {error}
              </p>
            )}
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
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              error={fieldErrors.password}
              required
            />
            <Button type="submit" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted dark:text-aubergine-200">
            New to BloodLink?{' '}
            <Link to="/register" className="font-semibold text-crimson-700 hover:underline dark:text-red-300">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
      <AuthPanel mode="login" />
    </section>
  );
};

export default Login;
