import { readDb } from '@/lib/db';
import { rateSummary } from '@/lib/analytics';
import { ok } from '@/lib/http';

export async function GET(request) {
  const db = readDb();
  const service = new URL(request.url).searchParams.get('service');
  return ok({ summary: rateSummary(db.equipment, service) });
}
