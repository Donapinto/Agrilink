import { readDb, writeDb } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { validateRequest, hasErrors } from '@/lib/validation';
import { ok, fail } from '@/lib/http';

export async function GET(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);
  const req = db.requests.find((r) => r.id === params.id);
  if (!req) return fail('Request not found.', 404);
  if (user.role === 'farmer' && req.farmerId !== user.id) return fail('Not your request.', 403);
  return ok({ request: req });
}

// Farmers may edit or cancel their own request while it is still open.
export async function PATCH(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  const req = db.requests.find((r) => r.id === params.id);
  if (!req) return fail('Request not found.', 404);
  if (!user || user.role !== 'farmer' || req.farmerId !== user.id) return fail('Not your request.', 403);
  if (req.status !== 'open') return fail('Only open requests can be changed.', 409);

  const body = await request.json().catch(() => null);
  if (!body) return fail('Invalid JSON body.');

  if (body.status === 'cancelled') {
    req.status = 'cancelled';
  } else {
    const merged = { ...req, ...body };
    const errors = validateRequest(merged);
    if (hasErrors(errors)) return fail('Please fix the highlighted fields.', 422, { fields: errors });
    Object.assign(req, {
      serviceType: merged.serviceType,
      crop: merged.crop,
      areaAcres: Number(merged.areaAcres),
      village: merged.village,
      startDate: merged.startDate,
      endDate: merged.endDate,
      notes: String(merged.notes || '').slice(0, 500),
    });
  }
  writeDb(db);
  return ok({ request: req });
}

export async function DELETE(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  const idx = db.requests.findIndex((r) => r.id === params.id);
  if (idx === -1) return fail('Request not found.', 404);
  const req = db.requests[idx];
  if (!user || user.role !== 'farmer' || req.farmerId !== user.id) return fail('Not your request.', 403);
  if (req.status !== 'open') return fail('Only open requests can be deleted. Cancel it instead.', 409);
  db.requests.splice(idx, 1);
  writeDb(db);
  return ok({ deleted: true });
}
