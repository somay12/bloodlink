import { useAuth } from '../hooks/useAuth.js';
import PlaceholderPage from './PlaceholderPage.jsx';

const Dashboard = () => {
  const { user } = useAuth();
  return (
    <PlaceholderPage
      eyebrow="Your BloodLink"
      title={`Welcome${user?.name ? `, ${user.name}` : ''}`}
      description="Your personal dashboard will bring your BloodLink activity together."
    />
  );
};

export default Dashboard;
