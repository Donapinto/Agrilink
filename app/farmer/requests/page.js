'use client';

import { useState } from 'react';
import Link from 'next/link';
import RoleGate from '@/components/RoleGate';
import MatchList from '@/components/MatchList';
import { Badge, Button, Card, EmptyState, ErrorBanner, Loading, PageHeader } from '@/components/ui';
import { apiFetch, useApiData, useApp } from '@/context/AppContext';
import { REQUEST_STATUS, serviceLabel, BOOKING_STATUS } from '@/lib/constants';
import { formatDate, daysBetween } from '@/lib/dates';

export default function MyRequestsPage() {
  return (
    <RoleGate roles={['farmer']}>
      <FarmerRequests />
    </RoleGate>
  );
}

function FarmerRequests() {
  const { userId, refresh } = useApp();
  const { loading, data, error } = useApiData('/api/requests');
  const bookingsState = useApiData('/api/bookings');
  const [openId, setOpenId] = useState(null);
  const [matches, setMatches] = useState({});
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');
  const [bookedNote, setBookedNote] = useState('');

  async function toggleMatches(requestId) {
    if (openId === requestId) return setOpenId(null);
    setOpenId(requestId);
    setActionError('');
    if (matches[requestId]) return;
    const res = await apiFetch(`/api/requests/${requestId}/match`, { userId });
    if (res.ok) setMatches((m) => ({ ...m, [requestId]: res.data.matches }));
    else setActionError(res.error);
  }

  async function book(requestId, equipmentId) {
    setBusy(equipmentId);
    setActionError('');
    setBookedNote('');
    const res = await apiFetch('/api/bookings', { userId, method: 'POST', body: { requestId, equipmentId } });
    setBusy(null);
    if (!res.ok) return setActionError(res.error);
    setBookedNote('Booking requested. The provider will confirm it shortly.');
    setMatches({});
    setOpenId(null);
    refresh();
  }

  async function changeRequest(id, body) {
    setActionError('');
    const res = await apiFetch(`/api/requests/${id}`, { userId, method: body ? 'PATCH' : 'DELETE', body });
    if (!res.ok) return setActionError(res.error);
    refresh();
  }

  async function deleteRequest(id) {
    setActionError('');
    const res = await apiFetch(`/api/requests/${id}`, { userId, method: 'DELETE' });
    if (!res.ok) return setActionError(res.error);
    refresh();
  }

  return (
    <>
      <PageHeader
        title="My requests"
        subtitle="Open requests show ranked providers. Matched requests show the booking status."
        action={<Link href="/farmer/request/new"><Button>Post a request</Button></Link>}
      />
      <ErrorBanner message={actionError} />
      {bookedNote && <p className="mb-4 rounded-lg bg-field-50 px-4 py-3 text-sm text-field-700">{bookedNote}</p>}

      {loading && <Loading />}
      {error && <ErrorBanner message={error} />}
      {data && data.requests.length === 0 && (
        <EmptyState title="No requests yet">
          <Link href="/farmer/request/new" className="text-field-700 underline">Post your first request</Link>
        </EmptyState>
      )}

      <ul className="space-y-4">
        {data?.requests.map((r) => {
          const st = REQUEST_STATUS[r.status] ?? { label: r.status, tone: 'gray' };
          const isOpen = openId === r.id;
          return (
            <li key={r.id}>
              <Card>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">{serviceLabel(r.serviceType)}</h2>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {r.crop} · {r.areaAcres} acre(s) · {r.village}
                    </p>
                    <p className="text-sm text-slate-600">
                      {formatDate(r.startDate)}
                      {r.endDate !== r.startDate ? ` to ${formatDate(r.endDate)}` : ''} ({daysBetween(r.startDate, r.endDate)} day
                      {daysBetween(r.startDate, r.endDate) > 1 ? 's' : ''})
                    </p>
                    {r.notes && <p className="mt-1 text-sm text-slate-500">Note: {r.notes}</p>}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {r.status === 'open' && (
                      <>
                        <Button onClick={() => toggleMatches(r.id)}>{isOpen ? 'Hide providers' : 'Find providers'}</Button>
                        <Button variant="secondary" onClick={() => changeRequest(r.id, { status: 'cancelled' })}>Cancel</Button>
                        <Button variant="danger" onClick={() => deleteRequest(r.id)}>Delete</Button>
                      </>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-5 border-t border-slate-200 pt-5">
                    <h3 className="mb-3 text-sm font-semibold text-slate-800">Ranked providers</h3>
                    {!matches[r.id] ? (
                      <Loading label="Finding providers…" />
                    ) : (
                      <MatchList
                        matches={matches[r.id]}
                        onBook={(eqId) => book(r.id, eqId)}
                        busyEquipmentId={busy}
                      />
                    )}
                  </div>
                )}

                <BookingForRequest bookings={bookingsState.data?.bookings} requestId={r.id} />
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// Shows the booking attached to a request, if one exists. The parent loads bookings once.
function BookingForRequest({ bookings, requestId }) {
  const booking = bookings?.find((b) => b.requestId === requestId);
  if (!booking) return null;
  const st = BOOKING_STATUS[booking.status] ?? { label: booking.status, tone: 'gray' };
  return (
    <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <span>Booking:</span>
      <Badge tone={st.tone}>{st.label}</Badge>
      <span className="text-slate-500">· agreed rate ₹{booking.agreedRate} {booking.rateUnit === 'acre' ? 'per acre' : `per ${booking.rateUnit}`}</span>
    </div>
  );
}
