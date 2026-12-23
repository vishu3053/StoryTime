// Starts a throwaway Postgres in memory with the same roles and auth.uid() that
// Supabase has, then runs every migration on it. Needs no Docker and no account.
const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const path = require('node:path');

const MIGRATIONS = path.join(__dirname, '..', 'migrations');

const SUPABASE_BASICS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  -- Hosted projects give these roles access to new tables, so the migrations
  -- have to take it away again. Copy that here to make the test honest.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

async function createDatabase() {
  const db = new PGlite();
  await db.exec(SUPABASE_BASICS);
  const files = fs.readdirSync(MIGRATIONS).filter((file) => file.endsWith('.sql'));
  for (const file of files.sort()) {
    await db.exec(fs.readFileSync(path.join(MIGRATIONS, file), 'utf8'));
  }
  return db;
}

/** Runs one query the way the app would: as this user, with all rules active. */
function queryAs(db, { role = 'authenticated', userId = '' }, sql, params = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId]);
    await tx.exec(`set local role ${role}`);
    return tx.query(sql, params);
  });
}

module.exports = { createDatabase, queryAs };
