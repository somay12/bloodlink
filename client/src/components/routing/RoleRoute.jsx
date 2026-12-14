import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';

const RoleRoute = ({ allowedRoles = [], children }) => {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      {allowedRoles.includes(user?.role) ? (
        children
      ) : (
        <Card role="alert" className="mx-auto max-w-xl overflow-hidden p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-light text-[#70521D] dark:bg-[#594629] dark:text-gold-dark">
            <ShieldAlert aria-hidden="true" className="h-8 w-8" strokeWidth={1.6} />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-gold">403 · Restricted area</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink dark:text-white">
            This page is for another role
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted dark:text-aubergine-200">
            Your account does not have permission to view this page. You can head back to your dashboard.
          </p>
          <Button as={Link} to="/dashboard" className="mt-6" icon={ArrowLeft}>Back to dashboard</Button>
        </Card>
      )}
    </ProtectedRoute>
  );
};

export default RoleRoute;
