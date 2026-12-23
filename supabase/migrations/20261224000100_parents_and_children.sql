-- Parent accounts and child profiles, with rules so that each parent can only
-- ever see and change their own family.

-- ---------------------------------------------------------------- tables

create table public.parent_profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  country text check (country ~ '^[A-Z]{2}$'),
  consent_given_at timestamptz,
  ai_enabled boolean not null default true,
  daily_story_quota int not null default 5 check (daily_story_quota >= 0),
  created_at timestamptz not null default now()
);

create table public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references public.parent_profiles on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20),
  avatar text not null default 'fox' check (avatar in ('fox', 'bear', 'cat', 'owl', 'lion')),
  age_band text not null check (age_band in ('3-4', '5-6', '7-8', '9-10')),
  favorite_topics text[] not null default '{}'
    check (favorite_topics <@ array['adventure', 'animals', 'fairy', 'dino', 'space', 'bed']),

  -- Parental controls. The screens for these come in Phase 6.
  age_ceiling text check (age_ceiling in ('3-4', '5-6', '7-8', '9-10')), -- null: no limit
  allowed_categories text[] -- null: every category
    check (allowed_categories <@ array['adventure', 'animals', 'fairy', 'dino', 'space', 'bed']),
  daily_limit_minutes int check (daily_limit_minutes between 1 and 1440), -- null: no limit
  bedtime time,
  bedtime_lock_enabled boolean not null default false,

  created_at timestamptz not null default now()
);

create index child_profiles_parent_id_idx on public.child_profiles (parent_id);

-- ------------------------------------- every new account gets a parent row

create function public.create_parent_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.parent_profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_parent_profile();

-- Accounts that were made before this migration ran.
insert into public.parent_profiles (id) select id from auth.users;

-- ----------------------------------------------------------- giving consent

-- The app calls this instead of writing the date itself, so the time always
-- comes from the server. Giving consent again keeps the first date.
create function public.give_parental_consent(country_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  if country_code is null or country_code !~ '^[A-Z]{2}$' then
    raise exception 'Choose a country' using errcode = '22023';
  end if;

  update public.parent_profiles
  set country = country_code, consent_given_at = coalesce(consent_given_at, now())
  where id = auth.uid();
end;
$$;

-- --------------------------------------------------------------- permissions
-- Start from nothing, then allow exactly what the app needs.

revoke all on public.parent_profiles, public.child_profiles from public, anon, authenticated;
grant all on public.parent_profiles, public.child_profiles to service_role;

-- consent_given_at, country and daily_story_quota are missing here on purpose.
grant select on public.parent_profiles to authenticated;
grant update (display_name, ai_enabled) on public.parent_profiles to authenticated;

-- parent_id is missing here on purpose: the database fills it in.
grant select, delete on public.child_profiles to authenticated;
grant insert (
  nickname, avatar, age_band, favorite_topics,
  age_ceiling, allowed_categories, daily_limit_minutes, bedtime, bedtime_lock_enabled
) on public.child_profiles to authenticated;
grant update (
  nickname, avatar, age_band, favorite_topics,
  age_ceiling, allowed_categories, daily_limit_minutes, bedtime, bedtime_lock_enabled
) on public.child_profiles to authenticated;

revoke execute on function public.create_parent_profile() from public, anon, authenticated;
revoke execute on function public.give_parental_consent(text) from public, anon;
grant execute on function public.give_parental_consent(text) to authenticated;

-- ----------------------------------------------------- row level security

alter table public.parent_profiles enable row level security;
alter table public.child_profiles enable row level security;

create policy "Parents see their own profile"
  on public.parent_profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Parents change their own profile"
  on public.parent_profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Parents see their own children"
  on public.child_profiles for select to authenticated
  using (parent_id = (select auth.uid()));

-- No child data can be stored before the parent has given consent.
create policy "Parents add children after consent"
  on public.child_profiles for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.parent_profiles p
      where p.id = (select auth.uid()) and p.consent_given_at is not null
    )
  );

create policy "Parents change their own children"
  on public.child_profiles for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

create policy "Parents remove their own children"
  on public.child_profiles for delete to authenticated
  using (parent_id = (select auth.uid()));
