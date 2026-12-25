-- Every place is looked up on Google Maps before anyone sees it.
-- checked_at set + google_place_id null = looked up and rejected; the row stays
-- so the same invented name isn't proposed and paid for again.
alter table places
  add column if not exists local_name text,
  add column if not exists google_place_id text,
  add column if not exists checked_at timestamptz;
