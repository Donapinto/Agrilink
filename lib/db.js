// A small JSON-file database for the pilot. Fine for local demos and a single
// server process. Swap for Postgres or Supabase before real multi-user use.
//
// The seed data is imported directly, so it is bundled with the code. This matters on
// Vercel, where the project folder is read-only at runtime. On Vercel the database is
// written to /tmp, which resets whenever the function restarts.
import fs from 'fs';
import path from 'path';
import seed from '@/data/seed.json';

const DEFAULT_PATH = process.env.VERCEL
  ? '/tmp/db.json'
  : path.join(process.cwd(), 'data', 'db.json');
const DB_PATH = process.env.AGRILINK_DB_PATH || DEFAULT_PATH;

export function writeDb(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    // Copy the bundled seed data rather than reading the file from disk.
    writeDb(JSON.parse(JSON.stringify(seed)));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

export function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
