import { readDb, writeDb, newId } from '@/lib/db';
import { getUser, requireRole } from '@/lib/auth';
import { validateRequest, hasErrors } from '@/lib/validation';
import { ok, fail } from '@/lib/http';

// Farmers see their own requests. Providers and coordinators see all requests.
export async function GET(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);

  const requests =
    user.role === 'farmer' ? db.requests.filter((r) => r.farmerId === user.id) : db.requests;
  return ok({ requests });
}

export async function POST(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!requireRole(user, ['farmer'])) return fail('Only farmers can post requests.', 403);

  const body = await request.json().catch(() => null);
  if (!body) return fail('Invalid JSON body.');

  const errors = validateRequest(body);
  if (hasErrors(errors)) return fail('Please fix the highlighted fields.', 422, { fields: errors });

  const record = {
    id: newId('req'),
    farmerId: user.id,
    serviceType: body.serviceType,
    crop: body.crop || 'other',
    areaAcres: Number(body.areaAcres),
    village: body.village,
    startDate: body.startDate,
    endDate: body.endDate,
    status: 'open',
    notes: String(body.notes || '').slice(0, 500),
    createdAt: new Date().toISOString(),
  };
  db.requests.push(record);
  writeDb(db);
  return ok({ request: record }, 201);
}
