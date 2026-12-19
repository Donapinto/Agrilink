// A small JSON-file database for the pilot. Fine for local demos and a single
// server process. Swap for Postgres or Supabase before real multi-user use.
import fs from 'fs';
import path from 'path';

const SEED_PATH = path.join(process.cwd(), 'data', 'seed.json');
const DB_PATH = process.env.AGRILINK_DB_PATH || path.join(process.cwd(), 'data', 'db.json');

export function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.copyFileSync(SEED_PATH, DB_PATH);
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

export function writeDb(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function resetDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.copyFileSync(SEED_PATH, DB_PATH);
}

export function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
