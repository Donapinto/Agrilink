import { readDb, writeDb, newId } from '@/lib/db';
import { getUser, requireRole } from '@/lib/auth';
import { rangesOverlap } from '@/lib/dates';
import { ACTIVE_BOOKING_STATUSES } from '@/lib/constants';
import { rankProviders } from '@/lib/matching';
import { ok, fail } from '@/lib/http';

// Farmers see their bookings. Providers see bookings on their equipment.
export async function GET(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);

  let bookings = db.bookings;
  if (user.role === 'farmer') bookings = bookings.filter((b) => b.farmerId === user.id);
  if (user.role === 'provider') bookings = bookings.filter((b) => b.providerId === user.id);
  return ok({ bookings });
}

// A farmer books one listed equipment for one of their requests.
export async function POST(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!requireRole(user, ['farmer'])) return fail('Only farmers can book equipment.', 403);

  const body = await request.json().catch(() => null);
  if (!body) return fail('Invalid JSON body.');

  const req = db.requests.find((r) => r.id === body.requestId);
  if (!req || req.farmerId !== user.id) return fail('Request not found.', 404);
  if (req.status !== 'open') return fail('This request is no longer open.', 409);

  const eq = db.equipment.find((e) => e.id === body.equipmentId);
  if (!eq) return fail('Equipment not found.', 404);
  if (!eq.services.includes(req.serviceType)) {
    return fail('This equipment does not offer the requested service.', 422);
  }

  // Re-check availability at booking time, since the ranking may be stale.
  const clash = db.bookings.some(
    (b) =>
      b.equipmentId === eq.id &&
      ACTIVE_BOOKING_STATUSES.includes(b.status) &&
      rangesOverlap(b.startDate, b.endDate, req.startDate, req.endDate)
  );
  const blocked = (eq.unavailableDates || []).some((d) => d >= req.startDate && d <= req.endDate);
  if (clash || blocked) return fail('This equipment is not available on those dates.', 409);

  const rankedMatch = rankProviders(req, [eq], db.bookings, db.users)[0];
  const booking = {
    id: newId('bk'),
    requestId: req.id,
    equipmentId: eq.id,
    providerId: eq.ownerId,
    farmerId: user.id,
    serviceType: req.serviceType,
    startDate: req.startDate,
    endDate: req.endDate,
    status: 'requested',
    agreedRate: eq.rateAmount,
    rateUnit: eq.rateUnit,
    estimate: rankedMatch?.estimate ?? null,
    createdAt: new Date().toISOString(),
  };
  db.bookings.push(booking);
  req.status = 'matched';
  writeDb(db);
  return ok({ booking }, 201);
}
