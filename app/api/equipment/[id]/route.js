import { readDb, writeDb } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { validateEquipment, hasErrors } from '@/lib/validation';
import { ok, fail } from '@/lib/http';
import { ACTIVE_BOOKING_STATUSES } from '@/lib/constants';

function findOwned(db, user, id) {
  const eq = db.equipment.find((e) => e.id === id);
  if (!eq) return { error: fail('Equipment not found.', 404) };
  if (!user || user.role !== 'provider' || eq.ownerId !== user.id) {
    return { error: fail('Not your equipment.', 403) };
  }
  return { eq };
}

export async function PATCH(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  const { eq, error } = findOwned(db, user, params.id);
  if (error) return error;

  const body = await request.json().catch(() => null);
  if (!body) return fail('Invalid JSON body.');

  const merged = { ...eq, ...body };
  const errors = validateEquipment(merged);
  if (hasErrors(errors)) return fail('Please fix the highlighted fields.', 422, { fields: errors });

  Object.assign(eq, {
    name: merged.name.trim(),
    services: merged.services,
    capacity: String(merged.capacity || '').slice(0, 60),
    rateUnit: merged.rateUnit,
    rateAmount: Number(merged.rateAmount),
    baseVillage: merged.baseVillage,
    villagesServed: merged.villagesServed,
    unavailableDates: Array.isArray(merged.unavailableDates) ? merged.unavailableDates : [],
  });
  writeDb(db);
  return ok({ equipment: eq });
}

export async function DELETE(request, { params }) {
  const db = readDb();
  const user = getUser(request, db);
  const { eq, error } = findOwned(db, user, params.id);
  if (error) return error;

  const active = db.bookings.some(
    (b) => b.equipmentId === eq.id && ACTIVE_BOOKING_STATUSES.includes(b.status)
  );
  if (active) return fail('This equipment has active bookings. Finish or cancel them first.', 409);

  db.equipment = db.equipment.filter((e) => e.id !== eq.id);
  writeDb(db);
  return ok({ deleted: true });
}
