import { readDb, writeDb } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { BOOKING_TRANSITIONS } from '@/lib/constants';
import { ok, fail } from '@/lib/http';

// Moves a booking through its workflow. Each transition states which role may make it.
export async function PATCH(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);

  const booking = db.bookings.find((b) => b.id === params.id);
  if (!booking) return fail('Booking not found.', 404);

  const isFarmer = user.role === 'farmer' && booking.farmerId === user.id;
  const isProvider = user.role === 'provider' && booking.providerId === user.id;
  if (!isFarmer && !isProvider) return fail('Not your booking.', 403);

  const body = await request.json().catch(() => null);
  const next = body?.status;
  const allowed = BOOKING_TRANSITIONS[booking.status]?.[next];
  if (!allowed) return fail(`Cannot move from ${booking.status} to ${next}.`, 409);

  const actor = isFarmer ? 'farmer' : 'provider';
  if (!allowed.includes(actor)) return fail('Your role cannot make this change.', 403);

  booking.status = next;
  booking.updatedAt = new Date().toISOString();

  // Keep the request in step with the booking.
  const req = db.requests.find((r) => r.id === booking.requestId);
  if (req) {
    if (next === 'completed') req.status = 'completed';
    if (next === 'declined' || next === 'cancelled') req.status = 'open';
  }

  writeDb(db);
  return ok({ booking });
}
