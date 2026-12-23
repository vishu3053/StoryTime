-- Story categories, stories, their pages and each child's reading progress.
-- Stories themselves are added by supabase/seed.sql.

-- ---------------------------------------------------------------- tables

create table public.categories (
  id text primary key, -- the same ids as CATEGORIES in src/utils/options.js
  name text not null,
  sort int not null
);

insert into public.categories (id, name, sort) values
  ('adventure', 'Adventure', 1),
  ('animals', 'Animals', 2),
  ('fairy', 'Fairy Tales', 3),
  ('dino', 'Dinosaurs', 4),
  ('space', 'Space', 5),
  ('bed', 'Bedtime', 6);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  summary text not null default '',
  moral text not null default '', -- one or two words, such as "Kindness"
  category_id text not null references public.categories,
  age_band text not null check (age_band in ('3-4', '5-6', '7-8', '9-10')),
  reading_minutes int not null default 1 check (reading_minutes between 1 and 60),
  cover_art text not null -- a drawing in src/components/art/drawings.js
    check (cover_art in ('fox', 'bear', 'cat', 'owl', 'lion',
                         'adventure', 'fairy', 'dino', 'space', 'bed')),
  cover_url text, -- a picture to use instead of the drawing
  language text not null default 'en',
  source text not null default 'curated' check (source in ('curated', 'ai')),
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'approved', 'rejected')),
  created_by uuid references public.parent_profiles on delete cascade, -- null: curated
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  -- An AI story always belongs to one parent; a curated story never does.
  check ((source = 'ai') = (created_by is not null))
);

create index stories_category_id_idx on public.stories (category_id);
create index stories_created_by_idx on public.stories (created_by);
-- Lets seed.sql run again without adding every story twice.
create unique index stories_curated_title_idx on public.stories (title) where source = 'curated';

create table public.story_pages (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories on delete cascade,
  page_no int not null check (page_no >= 1),
  text text not null,
  image_url text,
  audio_url text,
  audio_ms int check (audio_ms >= 0),
  unique (story_id, page_no)
);

-- Home shows unfinished stories from here. The reader fills it in (Phase 3).
create table public.progress (
  child_id uuid not null references public.child_profiles on delete cascade,
  story_id uuid not null references public.stories on delete cascade,
  page_no int not null default 1 check (page_no >= 1),
  position_ms int not null default 0 check (position_ms >= 0),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (child_id, story_id)
);

create index progress_story_id_idx on public.progress (story_id);

-- The time comes from the server, so a wrong clock on a phone does no harm.
create function public.touch_progress()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger progress_touch
  before insert or update on public.progress
  for each row execute function public.touch_progress();

-- --------------------------------------------------------------- permissions
-- The app can read stories but never write them, not even its own AI stories.

revoke all on public.categories, public.stories, public.story_pages, public.progress
  from public, anon, authenticated;
grant all on public.categories, public.stories, public.story_pages, public.progress
  to service_role;

grant select on public.categories, public.stories, public.story_pages to authenticated;
grant select, delete on public.progress to authenticated;
grant insert (child_id, story_id, page_no, position_ms, completed),
      update (child_id, story_id, page_no, position_ms, completed)
  on public.progress to authenticated;

revoke execute on function public.touch_progress() from public, anon, authenticated;

-- ----------------------------------------------------- row level security

alter table public.categories enable row level security;
alter table public.stories enable row level security;
alter table public.story_pages enable row level security;
alter table public.progress enable row level security;

create policy "Signed-in parents see the categories"
  on public.categories for select to authenticated
  using (true);

-- Parents see their own AI stories in every status, to review them. The screens
-- a child uses must always ask for status = 'approved'.
create policy "Parents see approved curated stories and their own"
  on public.stories for select to authenticated
  using (
    (source = 'curated' and status = 'approved')
    or created_by = (select auth.uid())
  );

-- The rule on stories also applies inside this check, so a page is visible
-- exactly when its story is.
create policy "Pages follow their story"
  on public.story_pages for select to authenticated
  using (exists (select 1 from public.stories s where s.id = story_id));

-- The same trick: child_profiles only shows a parent their own children.
create policy "Parents see their children's progress"
  on public.progress for select to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id));

create policy "Parents add progress for their children"
  on public.progress for insert to authenticated
  with check (
    exists (select 1 from public.child_profiles c where c.id = child_id)
    and exists (select 1 from public.stories s where s.id = story_id)
  );

create policy "Parents change their children's progress"
  on public.progress for update to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id))
  with check (
    exists (select 1 from public.child_profiles c where c.id = child_id)
    and exists (select 1 from public.stories s where s.id = story_id)
  );

create policy "Parents remove their children's progress"
  on public.progress for delete to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id));

-- ------------------------------------------------------------------- search

-- Finds approved stories that contain every word typed, best matches first.
-- It runs as the person asking, so the rules above still apply.
create function public.search_stories(search text)
returns setof public.stories
language sql
stable
set search_path = ''
as $$
  select s.*
  from public.stories s
  join public.categories c on c.id = s.category_id
  where s.status = 'approved'
    and btrim(search) <> ''
    and not exists (
      select 1
      from regexp_split_to_table(lower(btrim(left(search, 60))), '\s+') as word
      where strpos(lower(concat_ws(' ', s.title, s.summary, s.moral, c.name)), word) = 0
    )
  order by strpos(lower(s.title), lower(btrim(search))) = 0, s.title
  limit 30;
$$;

revoke execute on function public.search_stories(text) from public, anon;
grant execute on function public.search_stories(text) to authenticated;
