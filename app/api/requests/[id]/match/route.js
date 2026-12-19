import { readDb } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { rankProviders } from '@/lib/matching';
import { ok, fail } from '@/lib/http';

// Returns providers ranked for one request, with the reasons for each rank.
export async function GET(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);
  const req = db.requests.find((r) => r.id === params.id);
  if (!req) return fail('Request not found.', 404);
  if (user.role === 'farmer' && req.farmerId !== user.id) return fail('Not your request.', 403);

  const matches = rankProviders(req, db.equipment, db.bookings, db.users);
  return ok({ matches });
}
