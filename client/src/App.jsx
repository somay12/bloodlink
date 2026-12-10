import { Outlet, Route, Routes } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout.jsx';
import RoleRoute from './components/routing/RoleRoute.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import About from './pages/About.jsx';
import Camps from './pages/Camps.jsx';
import DesignSystem from './pages/DesignSystem.jsx';
import Donors from './pages/Donors.jsx';
import Eligibility from './pages/Eligibility.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';
import Requests from './pages/Requests.jsx';
import AdminAnalytics from './pages/dashboard/AdminAnalytics.jsx';
import AdminCamps from './pages/dashboard/AdminCamps.jsx';
import AdminOverview from './pages/dashboard/AdminOverview.jsx';
import AdminRequests from './pages/dashboard/AdminRequests.jsx';
import AdminUsers from './pages/dashboard/AdminUsers.jsx';
import DashboardIndexRedirect from './pages/dashboard/DashboardIndexRedirect.jsx';
import DonorDonations from './pages/dashboard/DonorDonations.jsx';
import DonorOverview from './pages/dashboard/DonorOverview.jsx';
import DonorResponses from './pages/dashboard/DonorResponses.jsx';
import Profile from './pages/dashboard/Profile.jsx';
import RequesterNewRequest from './pages/dashboard/RequesterNewRequest.jsx';
import RequesterOverview from './pages/dashboard/RequesterOverview.jsx';
import RequesterRequestDetails from './pages/dashboard/RequesterRequestDetails.jsx';
import RequesterRequests from './pages/dashboard/RequesterRequests.jsx';
import { useAuth } from './hooks/useAuth.js';

const DashboardRequests = () => {
  const { user } = useAuth();
  const Page = user?.role === 'admin' ? AdminRequests : RequesterRequests;
  return (
    <RoleRoute allowedRoles={['admin', 'requester']}>
      <Page />
    </RoleRoute>
  );
};

const App = () => (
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
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
