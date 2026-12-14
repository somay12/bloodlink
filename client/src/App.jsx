import { lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout.jsx';
import RoleRoute from './components/routing/RoleRoute.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import { useAuth } from './hooks/useAuth.js';

const Home = lazy(() => import('./pages/Home.jsx'));
const Donors = lazy(() => import('./pages/Donors.jsx'));
const Requests = lazy(() => import('./pages/Requests.jsx'));
const Camps = lazy(() => import('./pages/Camps.jsx'));
const Eligibility = lazy(() => import('./pages/Eligibility.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const DesignSystem = lazy(() => import('./pages/DesignSystem.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminAnalytics = lazy(() => import('./pages/dashboard/AdminAnalytics.jsx'));
const AdminCamps = lazy(() => import('./pages/dashboard/AdminCamps.jsx'));
const AdminOverview = lazy(() => import('./pages/dashboard/AdminOverview.jsx'));
const AdminRequests = lazy(() => import('./pages/dashboard/AdminRequests.jsx'));
const AdminUsers = lazy(() => import('./pages/dashboard/AdminUsers.jsx'));
const DashboardIndexRedirect = lazy(() => import('./pages/dashboard/DashboardIndexRedirect.jsx'));
const DonorDonations = lazy(() => import('./pages/dashboard/DonorDonations.jsx'));
const DonorOverview = lazy(() => import('./pages/dashboard/DonorOverview.jsx'));
const DonorResponses = lazy(() => import('./pages/dashboard/DonorResponses.jsx'));
const Profile = lazy(() => import('./pages/dashboard/Profile.jsx'));
const RequesterNewRequest = lazy(() => import('./pages/dashboard/RequesterNewRequest.jsx'));
const RequesterOverview = lazy(() => import('./pages/dashboard/RequesterOverview.jsx'));
const RequesterRequestDetails = lazy(() => import('./pages/dashboard/RequesterRequestDetails.jsx'));
const RequesterRequests = lazy(() => import('./pages/dashboard/RequesterRequests.jsx'));

const pageMeta = [
  ['/', 'BloodLink | Give blood. Give someone another day.', 'Find blood donors, connect with local requests, and discover community donation camps.'],
  ['/donors', 'Find Blood Donors | BloodLink', 'Find available blood donors by blood group and city with BloodLink.'],
  ['/requests', 'Blood Requests | BloodLink', 'Browse open blood donation requests and connect with requesters in your community.'],
  ['/camps', 'Upcoming Donation Camps | BloodLink', 'Discover upcoming blood donation camps near you.'],
  ['/eligibility', 'Donor Eligibility Guide | BloodLink', 'Check general blood donation eligibility guidance and next steps.'],
  ['/about', 'About BloodLink | Community care, connected', 'Learn how BloodLink connects donors, requesters, and local blood donation camps.'],
  ['/login', 'Sign in | BloodLink', 'Sign in to your BloodLink account.'],
  ['/register', 'Join BloodLink | Create an account', 'Join BloodLink as a blood donor or requester.'],
];

const DashboardRequests = () => {
  const { user } = useAuth();
  const Page = user?.role === 'admin' ? AdminRequests : RequesterRequests;
  return (
    <RoleRoute allowedRoles={['admin', 'requester']}>
      <Page />
    </RoleRoute>
  );
};

const App = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = pageMeta.find(([path]) => path === pathname);
    document.title = metadata?.[1] || (pathname.startsWith('/dashboard') ? 'Dashboard | BloodLink' : 'Page not found | BloodLink');
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.append(description);
    }
    description.content = metadata?.[2] || (pathname.startsWith('/dashboard') ? 'Manage your BloodLink account and community activity.' : 'The page you are looking for could not be found.');
  }, [pathname]);

  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="donors" element={<Donors />} />
          <Route path="requests" element={<Requests />} />
          <Route path="camps" element={<Camps />} />
          <Route path="eligibility" element={<Eligibility />} />
          <Route path="about" element={<About />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="design" element={<DesignSystem />} />
          <Route path="404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="dashboard"
          element={
            <RoleRoute allowedRoles={['donor', 'requester', 'admin']}>
              <DashboardLayout />
            </RoleRoute>
          }
        >
          <Route index element={<DashboardIndexRedirect />} />
          <Route path="donor" element={<RoleRoute allowedRoles={['donor']}><DonorOverview /></RoleRoute>} />
          <Route path="donations" element={<RoleRoute allowedRoles={['donor']}><DonorDonations /></RoleRoute>} />
          <Route path="responses" element={<RoleRoute allowedRoles={['donor']}><DonorResponses /></RoleRoute>} />
          <Route path="requester" element={<RoleRoute allowedRoles={['requester']}><RequesterOverview /></RoleRoute>} />
          <Route path="requests" element={<DashboardRequests />} />
          <Route path="requests/new" element={<RoleRoute allowedRoles={['requester']}><RequesterNewRequest /></RoleRoute>} />
          <Route path="requests/:id" element={<RoleRoute allowedRoles={['requester']}><RequesterRequestDetails /></RoleRoute>} />
          <Route path="admin" element={<RoleRoute allowedRoles={['admin']}><AdminOverview /></RoleRoute>} />
          <Route path="analytics" element={<RoleRoute allowedRoles={['admin']}><AdminAnalytics /></RoleRoute>} />
          <Route path="users" element={<RoleRoute allowedRoles={['admin']}><AdminUsers /></RoleRoute>} />
          <Route path="camps" element={<RoleRoute allowedRoles={['admin']}><AdminCamps /></RoleRoute>} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
