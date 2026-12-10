import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useTheme } from '../../store/ThemeContext.jsx';
import adminService from '../../services/adminService.js';

const COLORS = ['#9B1C2E', '#B7791F', '#2F7D5B', '#6D597A', '#4C78A8'];

const AdminAnalytics = () => {
  const { isDark } = useTheme();
  const { data, loading, error, refetch } = useFetch(adminService.analytics, []);
  const axis = isDark ? '#D8C8D4' : '#7A6B66';
  const grid = isDark ? '#493744' : '#E6DBCF';
  const tooltipStyle = {
    backgroundColor: isDark ? '#2E2230' : '#FFFFFF',
    border: `1px solid ${grid}`,
    borderRadius: 12,
    color: isDark ? '#FBF7F2' : '#2A1F1D',
  };
  const chartCard = (title, children) => (
    <Card className="p-5">
      <h2 className="mb-4 font-serif text-xl font-semibold text-ink dark:text-white">{title}</h2>
      <div className="h-72 w-full">{children}</div>
    </Card>
  );

  return (
    <section>
      <DashboardPageHeader title="Platform analytics" description="Trends across requests, donations, and the BloodLink community." />
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2" aria-label="Loading analytics">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-80" />)}</div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <EmptyState title="Analytics unavailable" description="Chart data could not be loaded." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {chartCard('Requests by blood group', (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.requestsByBloodGroup || []} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                <XAxis dataKey="bloodGroup" tick={{ fill: axis, fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: axis, fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#9B1C2E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ))}
          {chartCard('Donations per month', (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.donationsPerMonth || []} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fill: axis, fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: axis, fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="count" stroke="#2F7D5B" fill="#2F7D5B" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          ))}
          {chartCard('Users by role', (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.usersByRole || []} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={95} label={({ name, value }) => `${name}: ${value}`}>
                  {(data.usersByRole || []).map((entry, index) => <Cell key={entry.role} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ))}
          {chartCard('Requests by status', (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.requestsByStatus || []} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                <XAxis dataKey="status" tick={{ fill: axis, fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: axis, fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#B7791F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ))}
          <Card className="p-5">
            <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">Top donor cities</h2>
            {data.topCities?.length ? (
              <ol className="mt-4 space-y-3">
                {data.topCities.map((item, index) => (
                  <li key={item.city} className="flex items-center justify-between gap-4 border-b border-line pb-3 last:border-0 dark:border-aubergine-800">
                    <span className="text-sm text-ink dark:text-white">{index + 1}. {item.city}</span>
                    <span className="text-sm font-semibold text-crimson-700 dark:text-red-300">{item.count}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="mt-4 text-sm text-muted dark:text-aubergine-200">No donor city data yet.</p>}
          </Card>
        </div>
      )}
    </section>
  );
};

export default AdminAnalytics;
