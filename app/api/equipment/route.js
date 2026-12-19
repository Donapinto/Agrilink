import { readDb, writeDb, newId } from '@/lib/db';
import { getUser, requireRole } from '@/lib/auth';
import { validateEquipment, hasErrors } from '@/lib/validation';
import { ok, fail } from '@/lib/http';

// Anyone signed in can browse listings. Use ?ownerId= to filter to one provider.
export async function GET(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!user) return fail('Select a user first.', 401);
  const ownerId = new URL(request.url).searchParams.get('ownerId');
  const equipment = ownerId ? db.equipment.filter((e) => e.ownerId === ownerId) : db.equipment;
  return ok({ equipment });
}

export async function POST(request) {
  const db = readDb();
  const user = getUser(request, db);
  if (!requireRole(user, ['provider'])) return fail('Only providers can list equipment.', 403);

  const body = await request.json().catch(() => null);
  if (!body) return fail('Invalid JSON body.');

  const errors = validateEquipment(body);
  if (hasErrors(errors)) return fail('Please fix the highlighted fields.', 422, { fields: errors });

  const record = {
    id: newId('eq'),
    ownerId: user.id,
    name: body.name.trim(),
    services: body.services,
    capacity: String(body.capacity || '').slice(0, 60),
    rateUnit: body.rateUnit,
    rateAmount: Number(body.rateAmount),
    baseVillage: body.baseVillage,
    villagesServed: body.villagesServed,
    unavailableDates: Array.isArray(body.unavailableDates) ? body.unavailableDates : [],
    createdAt: new Date().toISOString(),
  };
  db.equipment.push(record);
  writeDb(db);
  return ok({ equipment: record }, 201);
}
