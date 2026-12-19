import { readDb } from '@/lib/db';
import { impactMetrics } from '@/lib/analytics';
import { ok } from '@/lib/http';

// The database is a file read at request time, so never prerender this route.
export const dynamic = 'force-dynamic';

export async function GET() {
  const db = readDb();
  return ok({ metrics: impactMetrics(db) });
}
