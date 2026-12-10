import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardPageHeader } from '../../components/dashboard/DashboardUI.jsx';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const DonorDonations = () => {
  const { data, loading, error, refetch } = useFetch(dashboardService.history, []);

  return (
    <section>
      <DashboardPageHeader title="Donation history" description="Your completed and upcoming donation records." />
      {loading ? (
        <div className="space-y-3" aria-label="Loading donation history">
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-16" />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data?.length ? (
        <EmptyState title="Your first donation is still ahead" description="When a donation is recorded, it will appear here with its date, units, and status." />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-wide text-muted dark:bg-aubergine-800 dark:text-aubergine-200">
                <tr>
                  <th scope="col" className="px-5 py-4">Date</th>
                  <th scope="col" className="px-5 py-4">Units</th>
                  <th scope="col" className="px-5 py-4">Donation</th>
                  <th scope="col" className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-aubergine-800">
                {data.map((donation) => (
                  <tr key={donation._id} className="text-ink dark:text-aubergine-50">
                    <td className="px-5 py-4">{formatDate(donation.date)}</td>
                    <td className="px-5 py-4">{donation.units ?? '—'}</td>
                    <td className="px-5 py-4">{donation.request?.hospital || donation.camp?.title || 'Blood donation'}</td>
                    <td className="px-5 py-4"><Badge variant={donation.status}>{donation.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </section>
  );
};

export default DonorDonations;
