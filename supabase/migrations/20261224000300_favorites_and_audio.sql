-- Each child's favorite stories, and where a story's recording is kept.

-- One recording per story, so the lock screen can show and move through all of it.
-- story_pages.audio_ms says how long each page lasts inside that recording.
alter table public.stories add column audio_url text;
alter table public.story_pages drop column audio_url; -- was never filled in

create table public.favorites (
  child_id uuid not null references public.child_profiles on delete cascade,
  story_id uuid not null references public.stories on delete cascade,
  created_at timestamptz not null default now(),
  primary key (child_id, story_id)
);

create index favorites_story_id_idx on public.favorites (story_id);

revoke all on public.favorites from public, anon, authenticated;
grant all on public.favorites to service_role;
grant select, delete on public.favorites to authenticated;
grant insert (child_id, story_id) on public.favorites to authenticated;

alter table public.favorites enable row level security;

-- child_profiles only shows a parent their own children.
create policy "Parents see their children's favorites"
  on public.favorites for select to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id));

create policy "Parents add favorites for their children"
  on public.favorites for insert to authenticated
  with check (
    exists (select 1 from public.child_profiles c where c.id = child_id)
    and exists (select 1 from public.stories s where s.id = story_id)
  );

create policy "Parents remove their children's favorites"
  on public.favorites for delete to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id));
