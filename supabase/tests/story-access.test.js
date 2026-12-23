const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { before, test } = require('node:test');

const { createDatabase, queryAs } = require('./database');

const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
const SEED = fs.readFileSync(path.join(__dirname, '..', 'seed.sql'), 'utf8');

const DENIED = /permission denied/;
const BLOCKED_BY_RULE = /row-level security/;

let db;
let story; // a curated story everyone may read
let mira; // child of A
let leo; // child of B
const asA = (sql, params) => queryAs(db, { userId: A }, sql, params);
const asB = (sql, params) => queryAs(db, { userId: B }, sql, params);
const asGuest = (sql) => queryAs(db, { role: 'anon' }, sql);

const addStory = async (title, source, status, owner) => {
  const { rows } = await db.query(
    `insert into stories (title, category_id, age_band, cover_art, source, status, created_by)
     values ($1, 'space', '5-6', 'space', $2, $3, $4) returning id`,
    [title, source, status, owner],
  );
  await db.query(`insert into story_pages (story_id, page_no, text) values ($1, 1, 'Hi')`, [
    rows[0].id,
  ]);
  return rows[0].id;
};
const addChild = async (as, name) => {
  await as(`insert into child_profiles (nickname, age_band) values ($1, '5-6')`, [name]);
  return (await as('select id from child_profiles')).rows[0].id;
};
const titles = async (as, where = 'true') =>
  (await as(`select title from stories where ${where} order by title`)).rows.map((r) => r.title);
const search = async (as, words) =>
  (await as('select title from search_stories($1)', [words])).rows.map((r) => r.title);

before(async () => {
  db = await createDatabase();
  await db.exec(SEED);
  await db.query('insert into auth.users (id) values ($1), ($2)', [A, B]);
  await asA(`select give_parental_consent('IN')`);
  await asB(`select give_parental_consent('US')`);
  mira = await addChild(asA, 'Mira');
  leo = await addChild(asB, 'Leo');
  story = (await db.query(`select id from stories where title = 'The Brave Little Fox'`)).rows[0]
    .id;
  await addStory('Curated draft', 'curated', 'draft', null);
  await addStory('Waiting robot', 'ai', 'pending', A);
  await addStory('Approved robot', 'ai', 'approved', A);
});

test('the seed has 18 stories: 3 in each category, 6 to 8 pages each', async () => {
  const { rows } = await db.query(
    `select category_id, count(*)::int as stories from stories
     where source = 'curated' and status = 'approved' group by 1`,
  );
  assert.equal(rows.length, 6);
  assert.ok(rows.every((row) => row.stories === 3));

  const pages = await db.query(
    `select s.title, count(*)::int as pages, max(p.page_no) as last,
            bool_and(s.summary <> '' and s.moral <> '') as complete
     from stories s join story_pages p on p.story_id = s.id
     where s.source = 'curated' and s.status = 'approved' group by 1`,
  );
  for (const row of pages.rows) {
    assert.ok(row.pages >= 6 && row.pages <= 8 && row.last === row.pages, row.title);
    assert.ok(row.complete, row.title);
  }
});

test('every age band has stories', async () => {
  const { rows } = await db.query('select distinct age_band from stories where source = $1', [
    'curated',
  ]);
  assert.equal(rows.length, 4);
});

test('running the seed again keeps the same stories and ids', async () => {
  const all = async () =>
    (await db.query('select id, title from stories order by title')).rows.map((r) => r.id);
  const first = await all();
  await db.exec(SEED);
  assert.deepEqual(await all(), first);
});

test('drafts are hidden, and AI stories are seen only by their own parent', async () => {
  const mine = await titles(asA);
  assert.ok(mine.includes('Waiting robot') && mine.includes('Approved robot'));
  assert.ok(!mine.includes('Curated draft'));
  assert.equal((await titles(asB)).length, 18);
});

test('pages are visible exactly when their story is', async () => {
  const count = async (as) =>
    (await as(`select count(distinct p.story_id)::int as n from story_pages p`)).rows[0].n;
  assert.equal(await count(asA), 20);
  assert.equal(await count(asB), 18);
});

test('parents cannot add, change or remove stories, pages or categories', async () => {
  await assert.rejects(
    asA(
      `insert into stories (title, category_id, age_band, cover_art, source, status, created_by)
       values ('X', 'space', '5-6', 'space', 'ai', 'approved', $1)`,
      [A],
    ),
    DENIED,
  );
  await assert.rejects(asA(`update stories set status = 'approved'`), DENIED);
  await assert.rejects(asA('delete from stories'), DENIED);
  await assert.rejects(asA(`update story_pages set text = 'X'`), DENIED);
  await assert.rejects(asA(`update categories set name = 'X'`), DENIED);
});

test('people who are not signed in can read nothing', async () => {
  for (const table of ['categories', 'stories', 'story_pages', 'progress', 'favorites']) {
    await assert.rejects(asGuest(`select * from ${table}`), DENIED);
  }
  await assert.rejects(asGuest(`select * from search_stories('fox')`), DENIED);
});

test('progress can be saved again and again for your own child', async () => {
  const save = (page) =>
    asA(
      `insert into progress (child_id, story_id, page_no) values ($1, $2, $3)
       on conflict (child_id, story_id) do update
       set child_id = excluded.child_id, story_id = excluded.story_id, page_no = excluded.page_no`,
      [mira, story, page],
    );
  await save(2);
  await save(4);
  const { rows } = await asA('select page_no from progress');
  assert.deepEqual(rows, [{ page_no: 4 }]);
});

test("a parent cannot see or touch another child's progress", async () => {
  assert.equal((await asB('select * from progress')).rows.length, 0);
  assert.equal((await asB('update progress set page_no = 1')).affectedRows, 0);
  assert.equal((await asB('delete from progress')).affectedRows, 0);
  const add = 'insert into progress (child_id, story_id) values ($1, $2)';
  await assert.rejects(asB(add, [mira, story]), BLOCKED_BY_RULE);
  await asB(add, [leo, story]);
  await assert.rejects(asB('update progress set child_id = $1', [mira]), BLOCKED_BY_RULE);
});

test('progress cannot point at a story the parent may not see', async () => {
  const { rows } = await db.query(`select id from stories where title = 'Waiting robot'`);
  await assert.rejects(
    asB('insert into progress (child_id, story_id) values ($1, $2)', [leo, rows[0].id]),
    BLOCKED_BY_RULE,
  );
});

test("favorites are only for the parent's own children", async () => {
  const add = 'insert into favorites (child_id, story_id) values ($1, $2) on conflict do nothing';
  await asA(add, [mira, story]);
  await asA(add, [mira, story]); // a second tap does no harm
  assert.equal((await asA('select * from favorites')).rows.length, 1);

  assert.equal((await asB('select * from favorites')).rows.length, 0);
  assert.equal((await asB('delete from favorites')).affectedRows, 0);
  await assert.rejects(asB(add, [mira, story]), BLOCKED_BY_RULE);
  await assert.rejects(asB('update favorites set child_id = $1', [leo]), DENIED);

  const { rows } = await db.query(`select id from stories where title = 'Waiting robot'`);
  await assert.rejects(asB(add, [leo, rows[0].id]), BLOCKED_BY_RULE);

  assert.equal((await asA('delete from favorites')).affectedRows, 1);
  await asA(add, [mira, story]);
  await asB(add, [leo, story]);
});

test('search finds words in any order, whatever the capitals', async () => {
  assert.equal((await search(asA, 'fox BRAVE'))[0], 'The Brave Little Fox');
  assert.equal((await search(asA, '  dinosaurs ')).length, 3); // by category name
  // The examples shown in the empty search box must find something.
  for (const example of ['fox', 'star', 'dinosaur']) {
    assert.ok((await search(asA, example)).length > 0, example);
  }
  assert.deepEqual(await search(asA, 'zzzz'), []);
  assert.deepEqual(await search(asA, '   '), []);
});

test('search treats symbols as plain text', async () => {
  for (const words of ['%', '_', "'; drop table stories; --", '\\', '(']) {
    assert.deepEqual(await search(asA, words), []);
  }
});

test('search shows no unapproved or private stories', async () => {
  assert.deepEqual(await search(asA, 'robot'), ['Approved robot']);
  assert.deepEqual(await search(asB, 'robot'), []);
  assert.deepEqual(await search(asA, 'curated draft'), []);
});

// Keep this test last: it removes parent A.
test("deleting an account removes its AI stories, progress and favorites, not anyone else's", async () => {
  await db.query('delete from auth.users where id = $1', [A]);
  assert.equal((await db.query(`select 1 from stories where source = 'ai'`)).rows.length, 0);
  assert.deepEqual((await db.query('select child_id from progress')).rows, [{ child_id: leo }]);
  assert.deepEqual((await db.query('select child_id from favorites')).rows, [{ child_id: leo }]);
  assert.equal((await titles(asB)).length, 18);
});
