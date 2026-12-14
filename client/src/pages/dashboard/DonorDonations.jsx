import { CalendarDays, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Loader.jsx';
import { DashboardEmptyState, DashboardPageHeader, DashboardToolbar, DataTable, StatusBadge } from '../../components/dashboard/DashboardUI.jsx';
import useFetch from '../../hooks/useFetch.js';
import dashboardService from '../../services/dashboardService.js';
import formatDate from '../../utils/formatDate.js';

const DonorDonations = () => {
  const { data, loading, error, refetch } = useFetch(dashboardService.history, []);

  return (
    <section>
      <DashboardPageHeader title="Donation history" description="A record of the donations that have made a difference." />
      {loading ? (
        <div className="space-y-3" aria-label="Loading donation history">
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-16" />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data?.length ? (
        <DashboardEmptyState
          title="Your first donation is still ahead"
          description="When a donation is recorded, it will appear here with its date, units, and status."
          action={<Button as={Link} to="/eligibility" variant="secondary">Check donor eligibility</Button>}
        />
      ) : (
        <>
          <DashboardToolbar count={data.length} countLabel={data.length === 1 ? 'donation' : 'donations'}>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-ink dark:text-aubergine-50">
              <CalendarDays size={16} className="text-gold" aria-hidden="true" /> Your donation records
            </span>
          </DashboardToolbar>
          <DataTable
            caption="Donation history"
            rows={data}
            columns={[
              {
                key: 'date',
                label: 'Date',
                render: (donation) => (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} className="text-gold" aria-hidden="true" />
                    {formatDate(donation.date)}
                  </span>
                ),
              },
              {
                key: 'units',
                label: 'Units',
                align: 'right',
                render: (donation) => <span className="font-medium tabular-nums">{donation.units ?? '—'}</span>,
              },
              {
                key: 'donation',
                label: 'Donation',
                render: (donation) => (
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={15} className="shrink-0 text-gold" aria-hidden="true" />
                    {donation.request?.hospital || donation.camp?.title || 'Blood donation'}
                  </span>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (donation) => <StatusBadge status={donation.status} />,
              },
            ]}
          />
        </>
      )}
    </section>
  );
};

export default DonorDonations;
