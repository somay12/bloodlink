import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

const DashboardIndexRedirect = () => {
  const { user } = useAuth();
  const overviewPath = {
    donor: '/dashboard/donor',
    requester: '/dashboard/requester',
    admin: '/dashboard/admin',
  }[user?.role];

  return <Navigate to={overviewPath || '/404'} replace />;
};

export default DashboardIndexRedirect;
