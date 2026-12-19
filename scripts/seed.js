// Resets the local database to the sample data in data/seed.json.
// Usage: npm run seed
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const seedPath = path.join(root, 'data', 'seed.json');
const dbPath = process.env.AGRILINK_DB_PATH || path.join(root, 'data', 'db.json');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.copyFileSync(seedPath, dbPath);

const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
console.log(`Seeded ${dbPath}`);
console.log(
  `  users: ${db.users.length}, equipment: ${db.equipment.length}, requests: ${db.requests.length}, bookings: ${db.bookings.length}`
);
