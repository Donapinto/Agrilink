'use client';

import { Card, ErrorBanner, Loading, PageHeader, StatCard } from '@/components/ui';
import { useApiData } from '@/context/AppContext';

export default function ImpactPage() {
  const { loading, data, error } = useApiData('/api/impact', { needsUser: false });
  const m = data?.metrics;

  return (
    <>
      <PageHeader
        title="Pilot impact"
        subtitle="Live figures from the platform. Use these in your impact report, and state which ones are estimates."
      />
      <ErrorBanner message={error} />
      {loading && <Loading />}

      {m && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Requests posted" value={m.totalRequests} hint={`${m.openRequests} still open`} />
            <StatCard label="Active bookings" value={m.activeBookings} hint="Requested, confirmed or in progress" />
            <StatCard label="Completed jobs" value={m.completedBookings} />
            <StatCard label="Providers listed" value={m.providersListed} />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <StatCard label="Provider idle days filled" value={m.idleDaysFilled} hint="Days of completed work" />
            <StatCard
              label="Value of completed work"
              value={`₹${m.estimatedValue.toLocaleString('en-IN')}`}
              hint="Estimate from posted rates"
            />
            <StatCard
              label="Farmer calls avoided (estimate)"
              value={m.callsAvoidedEstimate}
              hint={`Assumes ${m.callsPerBookingAssumption} calls per booking. Not measured.`}
            />
          </div>

          <Card className="mt-6">
            <h2 className="font-semibold text-slate-900">How to read these numbers</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>Counts come directly from the database.</li>
              <li>Value and calls avoided are estimates built on sample rates and an assumed call count.</li>
              <li>For the report, compare these with a baseline measured in the pilot, such as calls made before and after.</li>
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
