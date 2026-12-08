-- KCM Collects V4 starter schema for Supabase (not connected by this preview yet).
-- Run only after creating your own Supabase project and reviewing access policies.
create table if not exists public.collector_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  country text,
  bio text,
  favourite_decoration text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.collector_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  decorations_owned integer not null default 0 check (decorations_owned >= 0),
  completion_percent numeric(5,2) not null default 0 check (completion_percent between 0 and 100),
  sceneries_owned integer not null default 0 check (sceneries_owned >= 0),
  updated_at timestamptz not null default now()
);
create table if not exists public.collector_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  decoration_id text not null,
  decoration_name text not null,
  owned_copies integer not null default 0 check (owned_copies >= 0),
  is_wishlisted boolean not null default false,
  note text,
  image_url text,
  updated_at timestamptz not null default now(),
  unique(user_id, decoration_id)
);
alter table public.collector_profiles enable row level security;
alter table public.collector_stats enable row level security;
alter table public.collector_items enable row level security;
create policy "public profiles readable" on public.collector_profiles for select using (is_public or auth.uid() = user_id);
create policy "profile owner manages own profile" on public.collector_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "public stats readable" on public.collector_stats for select using (exists(select 1 from public.collector_profiles p where p.user_id = collector_stats.user_id and p.is_public) or auth.uid() = user_id);
create policy "stats owner manages own stats" on public.collector_stats for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items owner reads own items" on public.collector_items for select using (auth.uid() = user_id);
create policy "items owner manages own items" on public.collector_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace view public.public_collector_leaderboard as
select p.username, p.country, s.xp, s.level, s.decorations_owned, s.completion_percent, s.sceneries_owned
from public.collector_profiles p join public.collector_stats s on s.user_id = p.user_id
where p.is_public = true;
