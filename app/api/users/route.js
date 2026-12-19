import { readDb } from '@/lib/db';
import { ok } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = readDb();
  return ok({ users: db.users });
}
