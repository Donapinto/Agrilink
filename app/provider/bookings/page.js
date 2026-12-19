'use client';

import { useState } from 'react';
import RoleGate from '@/components/RoleGate';
import { Badge, Button, Card, EmptyState, ErrorBanner, Loading, PageHeader } from '@/components/ui';
import { apiFetch, useApiData, useApp } from '@/context/AppContext';
import { BOOKING_STATUS, BOOKING_TRANSITIONS, serviceLabel } from '@/lib/constants';
import { formatDate } from '@/lib/dates';

const ACTION_LABELS = {
  confirmed: 'Confirm',
  declined: 'Decline',
  in_progress: 'Mark started',
  completed: 'Mark completed',
  cancelled: 'Cancel',
};

export default function ProviderBookingsPage() {
  return (
    <RoleGate roles={['provider']}>
      <ProviderBookings />
    </RoleGate>
  );
}

function ProviderBookings() {
  const { userId, refresh } = useApp();
  const { loading, data, error } = useApiData('/api/bookings');
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');

  async function move(bookingId, status) {
    setBusy(bookingId);
    setActionError('');
    const res = await apiFetch(`/api/bookings/${bookingId}`, { userId, method: 'PATCH', body: { status } });
    setBusy(null);
    if (!res.ok) return setActionError(res.error);
    refresh();
  }

  const sorted = [...(data?.bookings ?? [])].sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <>
      <PageHeader title="Bookings" subtitle="Confirm incoming requests and update jobs as they progress." />
      <ErrorBanner message={actionError || error} />
      {loading && <Loading />}
      {data && sorted.length === 0 && (
        <EmptyState title="No bookings yet">Farmers who book your equipment will appear here.</EmptyState>
      )}

      <ul className="space-y-4">
        {sorted.map((b) => {
          const st = BOOKING_STATUS[b.status] ?? { label: b.status, tone: 'gray' };
          const actions = Object.keys(BOOKING_TRANSITIONS[b.status] ?? {}).filter((next) =>
            BOOKING_TRANSITIONS[b.status][next].includes('provider')
          );
          return (
            <li key={b.id}>
              <Card>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">{serviceLabel(b.serviceType)}</h2>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatDate(b.startDate)}
                      {b.endDate !== b.startDate ? ` to ${formatDate(b.endDate)}` : ''} · agreed rate ₹{b.agreedRate}{' '}
                      {b.rateUnit === 'acre' ? 'per acre' : `per ${b.rateUnit}`}
                    </p>
                    <p className="text-xs text-slate-500">Booking {b.id} · request {b.requestId}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {actions.map((next) => (
                      <Button
                        key={next}
                        variant={next === 'declined' || next === 'cancelled' ? 'secondary' : 'primary'}
                        disabled={busy === b.id}
                        onClick={() => move(b.id, next)}
                      >
                        {ACTION_LABELS[next]}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
