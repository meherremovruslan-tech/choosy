-- ============================================================
-- Choosy — schema
-- Run this once in the Supabase SQL editor for a fresh project.
--
-- Access model: every table is read/written exclusively through
-- Next.js API routes using the service-role key (see lib/supabase.js).
-- RLS is on with no policies, and anon/authenticated have no grants, so
-- nothing but the service-role key (which bypasses RLS) gets in.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---- accounts (trip owners only — participants never need one) ----
create table users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  password_hash  text,                 -- null for Google-only accounts
  email_verified boolean not null default false,
  display_name   text,
  avatar_emoji   text,
  created_at     timestamptz not null default now()
);

-- ---- trips ----
create table trips (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null references users(id) on delete cascade,
  status            text not null default 'intake'
                       check (status in ('intake', 'agree', 'ready')),
  planned_travelers int not null default 1 check (planned_travelers between 1 and 6),
  -- choices from the agree/clash screen; non-null while status = 'agree' means building
  group_decisions   jsonb,
  created_at        timestamptz not null default now()
);
create index trips_owner_id_idx on trips(owner_id);

create table trip_cities (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips(id) on delete cascade,
  name        text not null,
  start_date  date,
  end_date    date,
  sort_order  int not null default 0,
  season_hint text  -- short Claude-generated seasonal tip, set at trip creation
);
create index trip_cities_trip_id_idx on trip_cities(trip_id);

-- ---- participants (the owner is a participant too, is_owner = true) ----
create table participants (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references trips(id) on delete cascade,
  token      uuid not null default gen_random_uuid() unique, -- the invite-link credential
  name       text,
  initials   text,
  is_owner   boolean not null default false,
  status     text not null default 'invited'
               check (status in ('invited', 'opened', 'answered')),
  created_at timestamptz not null default now()
);
create index participants_trip_id_idx on participants(trip_id);

create table participant_prefs (
  participant_id uuid primary key references participants(id) on delete cascade,
  vibes          text[] not null default '{}',
  budget         text,
  notes          text,
  submitted_at   timestamptz
);

-- ---- places: a shared, reusable pool per city, seeded by Claude once ----
create table places (
  id         uuid primary key default gen_random_uuid(),
  city_key   text not null,        -- normalised city name, e.g. "lisbon-pt"
  name       text not null,
  category   text,
  blurb      text,                 -- neutral factual description, not personalised
  attributes text[] not null default '{}', -- tags for matching: 'loud','family','late-night',...
  local_name text,                 -- name in the local language, used to find it on Google Maps
  google_place_id text,            -- null until confirmed on Google Maps; only confirmed places are shown
  checked_at timestamptz,          -- set with a null google_place_id = looked up and rejected
  created_at timestamptz not null default now(),
  unique (city_key, name)
);
create index places_city_key_idx on places(city_key);

-- every rating a participant leaves on a place, tied to the trip that prompted it
create table place_ratings (
  id             uuid primary key default gen_random_uuid(),
  place_id       uuid not null references places(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  trip_id        uuid not null references trips(id) on delete cascade,
  verdict        text not null check (verdict in ('up', 'down', 'skip')),
  created_at     timestamptz not null default now(),
  unique (place_id, participant_id)
);
create index place_ratings_place_id_idx on place_ratings(place_id);

-- aggregate rating per place. rating_pct is null (not 0) until someone has
-- actually rated it — that null is what drives the cold-start UNRATED badge.
create view place_ratings_agg as
select
  place_id,
  count(*) filter (where verdict in ('up', 'down')) as rating_count,
  round(
    100.0 * count(*) filter (where verdict = 'up')
    / nullif(count(*) filter (where verdict in ('up', 'down')), 0)
  ) as rating_pct
from place_ratings
group by place_id;

-- ---- what a trip actually shows, generated once per city by Claude ----
create table trip_recommendations (
  id                 uuid primary key default gen_random_uuid(),
  trip_id            uuid not null references trips(id) on delete cascade,
  trip_city_id       uuid not null references trip_cities(id) on delete cascade,
  place_id           uuid not null references places(id) on delete cascade,
  personalised_blurb text not null,
  attribution        text,   -- e.g. "FOR LEYLA" / "NOT FOR MEI", nullable
  saved              boolean not null default false,
  rank               int not null default 0,
  created_at         timestamptz not null default now(),
  unique (trip_city_id, place_id)
);
create index trip_recommendations_trip_id_idx on trip_recommendations(trip_id);

create table trip_exclusions (
  id           uuid primary key default gen_random_uuid(),
  trip_id      uuid not null references trips(id) on delete cascade,
  trip_city_id uuid not null references trip_cities(id) on delete cascade,
  place_id     uuid not null references places(id) on delete cascade,
  reason       text not null,
  kind         text not null check (kind in ('hard-rule', 'judgement')),
  restored     boolean not null default false, -- "Put it back" flips this
  created_at   timestamptz not null default now(),
  unique (trip_city_id, place_id)
);
create index trip_exclusions_trip_id_idx on trip_exclusions(trip_id);

-- ---- fun facts: a handful per city, shown while a guide is building.
-- Shared and cached like `places` — generated once per city_key, reused
-- by every future trip to that city. ----
create table city_facts (
  city_key   text primary key,
  facts      text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---- access ----
-- New Supabase projects no longer expose new tables to the API by default.
-- Only the server's key gets in; anon and authenticated are kept out.
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;

alter table users enable row level security;
alter table trips enable row level security;
alter table trip_cities enable row level security;
alter table participants enable row level security;
alter table participant_prefs enable row level security;
alter table places enable row level security;
alter table place_ratings enable row level security;
alter table trip_recommendations enable row level security;
alter table trip_exclusions enable row level security;
alter table city_facts enable row level security;
