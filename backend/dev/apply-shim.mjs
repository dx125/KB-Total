// =============================================================================
// Apply dev/supabase-shim.sql (the Supabase roles and auth.users table that the
// migrations expect) to a LOCAL PostgreSQL. Run it before scripts/migrate.mjs.
//
//   cd backend/scripts && npm ci
//   export DATABASE_URL='postgresql://postgres@localhost:5432/kb?sslmode=disable'
//   node ../dev/apply-shim.mjs && node migrate.mjs
//
// Safe to run repeatedly. Refuses to run against a Supabase-hosted database, which
// already has these objects.
// =============================================================================
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
// `pg` is installed in scripts/node_modules (npm ci in backend/scripts).
const require = createRequire(join(HERE, '..', 'scripts', 'package.json'));

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
  console.error('Set DATABASE_URL, for example postgresql://postgres@localhost:5432/kb?sslmode=disable');
  process.exit(1);
}
if (/supabase\.(co|com)/i.test(DATABASE_URL)) {
  console.error('Refusing to apply the local shim to a Supabase-hosted database.');
  process.exit(1);
}

let pg;
try {
  pg = require('pg');
} catch {
  console.error('Cannot load "pg". Run `npm ci` in backend/scripts first.');
  process.exit(1);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
try {
  await client.connect();
  await client.query(readFileSync(join(HERE, 'supabase-shim.sql'), 'utf-8'));
  console.log('Supabase shim applied (roles anon, authenticated, service_role; table auth.users).');
} catch (e) {
  console.error('Failed to apply the shim:', e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
