import { useAuth } from '../../hooks/useAuth.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import Card from '../ui/Card.jsx';

const RoleRoute = ({ allowedRoles = [], children }) => {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      {allowedRoles.includes(user?.role) ? (
        children
      ) : (
        <Card role="alert" className="mx-auto max-w-xl text-center">
          <p className="text-sm font-semibold text-crimson-700 dark:text-red-300">403</p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-ink dark:text-white">
            Access denied
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-aubergine-200">
            Your account does not have permission to view this page.
          </p>
        </Card>
      )}
    </ProtectedRoute>
  );
};

export default RoleRoute;
