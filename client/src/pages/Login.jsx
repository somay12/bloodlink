import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);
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
    <section className="mx-auto grid max-w-6xl gap-8 py-6 md:grid-cols-2 md:items-stretch md:gap-12 md:py-12">
      <div className="flex flex-col justify-center py-4 md:px-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#70521D] dark:text-gold-dark">
          Welcome back
        </p>
        <h1 className="mt-3 font-serif text-h1 font-semibold text-ink dark:text-white">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted dark:text-aubergine-200">
          Access your BloodLink account.
        </p>
        <Card className="mt-7 border-gold/20 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <p role="alert" className="rounded-xl border border-crimson-600/20 bg-crimson-50 px-4 py-3 text-sm text-crimson-800 dark:bg-crimson-900/40 dark:text-crimson-200">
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
            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={values.password}
                onChange={handleChange}
                error={fieldErrors.password}
                required
                className="pr-12"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-2 top-7 flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-cream hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-white"
              >
                {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
              </button>
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted dark:text-aubergine-200">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-success" /> Your account details stay protected.
          </p>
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
