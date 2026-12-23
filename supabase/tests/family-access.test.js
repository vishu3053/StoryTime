const assert = require('node:assert/strict');
const { before, test } = require('node:test');

const { createDatabase, queryAs } = require('./database');

const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
const C = '00000000-0000-0000-0000-00000000000c'; // never gives consent

let db;
const asA = (sql, params) => queryAs(db, { userId: A }, sql, params);
const asB = (sql, params) => queryAs(db, { userId: B }, sql, params);
const asC = (sql, params) => queryAs(db, { userId: C }, sql, params);
const asGuest = (sql) => queryAs(db, { role: 'anon' }, sql);

const DENIED = /permission denied/;
const BLOCKED_BY_RULE = /row-level security/;

before(async () => {
  db = await createDatabase();
  await db.query('insert into auth.users (id) values ($1), ($2), ($3)', [A, B, C]);
  await asA(`select give_parental_consent('IN')`);
  await asB(`select give_parental_consent('US')`);
  await asA(`insert into child_profiles (nickname, age_band) values ('Mira', '5-6')`);
  await asB(`insert into child_profiles (nickname, age_band) values ('Leo', '7-8')`);
});

test('a new account gets its own parent profile', async () => {
  const { rows } = await asA('select id, country, consent_given_at from parent_profiles');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, A);
  assert.equal(rows[0].country, 'IN');
  assert.ok(rows[0].consent_given_at);
});

test('each parent sees only their own children', async () => {
  const names = async (as) =>
    (await as('select nickname from child_profiles')).rows.map((row) => row.nickname);
  assert.deepEqual(await names(asA), ['Mira']);
  assert.deepEqual(await names(asB), ['Leo']);
});

test("a parent cannot change or delete another parent's children", async () => {
  const change = await asB(`update child_profiles set nickname = 'X' where nickname = 'Mira'`);
  assert.equal(change.affectedRows, 0);
  const remove = await asB(`delete from child_profiles where parent_id = $1`, [A]);
  assert.equal(remove.affectedRows, 0);
  const { rows } = await asA('select nickname from child_profiles');
  assert.equal(rows[0].nickname, 'Mira');
});

test('a parent cannot place a child in another family', async () => {
  await assert.rejects(
    asB(`insert into child_profiles (parent_id, nickname, age_band) values ($1, 'X', '3-4')`, [A]),
    DENIED,
  );
  await assert.rejects(asB('update child_profiles set parent_id = $1', [A]), DENIED);
});

test('children cannot be added before consent', async () => {
  await assert.rejects(
    asC(`insert into child_profiles (nickname, age_band) values ('X', '3-4')`),
    BLOCKED_BY_RULE,
  );
});

test('parents cannot edit their quota, consent date or country directly', async () => {
  await assert.rejects(asA('update parent_profiles set daily_story_quota = 999'), DENIED);
  await assert.rejects(asC('update parent_profiles set consent_given_at = now()'), DENIED);
  await assert.rejects(asA(`update parent_profiles set country = 'FR'`), DENIED);
});

test("changing settings touches only the parent's own row", async () => {
  const result = await asA('update parent_profiles set ai_enabled = false');
  assert.equal(result.affectedRows, 1);
  assert.equal((await asB('select ai_enabled from parent_profiles')).rows[0].ai_enabled, true);
});

test('consent keeps its first date and needs a real country code', async () => {
  const date = async () =>
    String((await asA('select consent_given_at::text as at from parent_profiles')).rows[0].at);
  const first = await date();
  await asA(`select give_parental_consent('IN')`);
  assert.equal(await date(), first);
  await assert.rejects(asA(`select give_parental_consent('India')`), /Choose a country/);
});

test('people who are not signed in can reach nothing', async () => {
  await assert.rejects(asGuest('select * from parent_profiles'), DENIED);
  await assert.rejects(asGuest('select * from child_profiles'), DENIED);
  await assert.rejects(asGuest(`select give_parental_consent('IN')`), DENIED);
});

test('bad child details are refused', async () => {
  const add = (nickname, age, topics) =>
    asA('insert into child_profiles (nickname, age_band, favorite_topics) values ($1, $2, $3)', [
      nickname,
      age,
      topics,
    ]);
  await assert.rejects(add('   ', '5-6', []), /check constraint/);
  await assert.rejects(add('x'.repeat(21), '5-6', []), /check constraint/);
  await assert.rejects(add('Ok', '12-13', []), /check constraint/);
  await assert.rejects(add('Ok', '5-6', ['guns']), /check constraint/);
});

test('every table has row level security switched on', async () => {
  const { rows } = await db.query(
    `select relname from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`,
  );
  assert.deepEqual(rows, []);
});

// Keep this test last: it removes parent A.
test('deleting an account removes the whole family and nobody else', async () => {
  await db.query('delete from auth.users where id = $1', [A]);
  const { rows } = await db.query('select nickname from child_profiles');
  assert.deepEqual(rows, [{ nickname: 'Leo' }]);
});
