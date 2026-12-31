-- Sacred Vitae schema. Runs unchanged on local Postgres and on Supabase.
-- The app connects as the database owner from the server only. Row level security
-- is on with no policies, so Supabase's public (anon/authenticated) API reads nothing.

create table events (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null check (length(trim(title)) > 0),
  kind        text not null default '',
  blurb       text not null default '',
  about       text not null default '',
  bring       text not null default '',
  event_date  date,
  start_time  time,
  end_time    time,
  venue       text not null default '',
  price       text not null default 'Free',
  capacity    integer not null default 20 check (capacity > 0),
  cover       text not null default '',
  status      text not null default 'draft' check (status in ('draft','published','cancelled')),
  is_open     boolean not null default true,
  allow_guests boolean not null default true,
  waitlist    boolean not null default true,
  featured    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (status <> 'published' or (event_date is not null and length(trim(venue)) > 0))
);
create unique index events_one_featured on events (featured) where featured;
create index events_status_date on events (status, event_date);

create table event_photos (
  id       uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  src      text not null,
  position integer not null default 0
);
create index event_photos_event on event_photos (event_id, position);

create table signups (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid not null references events(id) on delete cascade,
  name         text not null,
  email        text not null check (email = lower(email)),
  phone        text not null default '',
  guest_name   text not null default '',
  status       text not null check (status in ('going','waitlist','cancelled')),
  attended     boolean not null default false,
  source       text not null default 'web' check (source in ('web','admin')),
  cancel_token uuid not null unique default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  cancelled_at timestamptz
);
create unique index signups_one_live_booking on signups (event_id, email) where status <> 'cancelled';
create index signups_event on signups (event_id, created_at);
create index signups_email on signups (email);

create table posts (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null check (length(trim(title)) > 0),
  preview    text not null default '',
  body_html  text not null default '',
  topic      text not null default 'Movement',
  author     text not null default '',
  publish_on date,
  cover      text not null default '',
  status     text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  featured   boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('scheduled','published') or publish_on is not null)
);
create unique index posts_one_featured on posts (featured) where featured;
create index posts_status_date on posts (status, publish_on desc);

create table moments (
  id         uuid primary key default gen_random_uuid(),
  src        text not null,
  caption    text not null default '',
  visible    boolean not null default true,
  position   integer not null default 0,
  created_at timestamptz not null default now()
);

create table site_settings (
  id         boolean primary key default true check (id),
  content    jsonb not null,
  updated_at timestamptz not null default now()
);

create table contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null check (email = lower(email)),
  message    text not null,
  status     text not null default 'new' check (status in ('new','read','archived')),
  created_at timestamptz not null default now()
);
create index contact_messages_status on contact_messages (status, created_at desc);

create table emails (
  id         uuid primary key default gen_random_uuid(),
  to_email   text not null,
  subject    text not null,
  body       text not null,
  kind       text not null,
  event_id   uuid references events(id) on delete set null,
  -- queued: waiting to send. logged: recorded only, no email provider configured.
  status     text not null default 'queued' check (status in ('queued','sent','logged','failed')),
  error      text,
  created_at timestamptz not null default now(),
  sent_at    timestamptz
);
create index emails_created on emails (created_at desc);
create index emails_to on emails (to_email);

create table media (
  id         uuid primary key default gen_random_uuid(),
  filename   text not null,
  mime       text not null check (mime in ('image/jpeg','image/png','image/webp')),
  data       bytea not null,
  created_at timestamptz not null default now()
);

create table admin_activity (
  id         bigint generated always as identity primary key,
  actor      text not null,
  summary    text not null,
  created_at timestamptz not null default now()
);

create table rate_limits (
  key          text not null,
  window_start timestamptz not null,
  hits         integer not null default 1,
  primary key (key, window_start)
);

do $$
declare t text;
begin
  foreach t in array array['events','event_photos','signups','posts','moments','site_settings',
    'contact_messages','emails','media','admin_activity','rate_limits']
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;
