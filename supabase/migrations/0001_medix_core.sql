-- Medix 0001: core schema, strict RLS on every table, private storage bucket.
-- After this file, migrations are additive only. Content is user-owned: no seed data here.
begin;

-- Server-controlled row metadata: version bump, timestamps, immutable id/owner.
create or replace function public.medix_row_meta() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.id <> old.id then
      raise exception 'id is immutable' using errcode = '42501';
    end if;
    if new.owner_id <> old.owner_id then
      raise exception 'owner_id is immutable' using errcode = '42501';
    end if;
    new.created_at := old.created_at;
    new.version := old.version + 1;
  end if;
  new.updated_at := now();
  return new;
end $$;

-- Column template shared by every table (dropped at the end).
create table public.medix_meta (
  id uuid not null default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  version integer not null default 1
);

create table public.settings (
  like public.medix_meta including defaults,
  language text not null default 'en' check (language in ('en', 'ar')),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  data jsonb not null default '{}'::jsonb,
  unique (owner_id)
);

create table public.specialties (
  like public.medix_meta including defaults,
  name_en text not null,
  name_ar text,
  position double precision not null default 0
);

create table public.topics (
  like public.medix_meta including defaults,
  type text not null check (type in ('disease', 'presentation', 'drug', 'investigation', 'skill')),
  title text not null check (length(btrim(title)) > 0),
  title_ar text,
  specialty_id uuid,
  favorite boolean not null default false,
  needs_revision boolean not null default false,
  confidence smallint check (confidence between 1 and 3),
  review_due date,
  last_reviewed_at timestamptz,
  last_opened_at timestamptz
);

create table public.drug_details (
  like public.medix_meta including defaults,
  topic_id uuid not null,
  generic_name text,
  brands text[] not null default '{}',
  drug_class text,
  unique (topic_id)
);

create table public.sections (
  like public.medix_meta including defaults,
  topic_id uuid not null,
  kind text,
  heading text not null default '',
  body jsonb not null default '{}'::jsonb,
  body_text text not null default '',
  position double precision not null default 0,
  trust text not null default 'personal' check (trust in ('personal', 'guideline', 'reference', 'unverified')),
  collapsed boolean not null default false,
  dir text not null default 'auto' check (dir in ('auto', 'ltr', 'rtl'))
);

create table public.sources (
  like public.medix_meta including defaults,
  kind text not null check (kind in ('guideline', 'book', 'lecture', 'video', 'question_bank', 'clinical', 'other')),
  name text not null,
  detail text,
  url text,
  published_at date,
  last_verified_at date
);

create table public.section_sources (
  like public.medix_meta including defaults,
  section_id uuid not null,
  source_id uuid not null,
  unique (section_id, source_id)
);

create table public.links (
  like public.medix_meta including defaults,
  from_topic_id uuid not null,
  from_section_id uuid,
  to_topic_id uuid,
  target_title text,
  relation text,
  check (to_topic_id is not null or target_title is not null)
);

create table public.captures (
  like public.medix_meta including defaults,
  title text,
  body jsonb not null default '{}'::jsonb,
  body_text text not null default '',
  status text not null default 'inbox' check (status in ('inbox', 'filed', 'archived')),
  source_id uuid,
  specialty_id uuid,
  linked_topic_id uuid,
  filed_section_id uuid,
  dir text not null default 'auto' check (dir in ('auto', 'ltr', 'rtl'))
);

create table public.attachments (
  like public.medix_meta including defaults,
  topic_id uuid,
  section_id uuid,
  capture_id uuid,
  name text not null,
  mime text not null,
  size_bytes bigint not null default 0,
  bucket_path text not null unique,
  check (num_nonnulls(topic_id, section_id, capture_id) = 1),
  check (bucket_path like (owner_id::text || '/%'))
);

create table public.aliases (
  like public.medix_meta including defaults,
  topic_id uuid not null,
  alias text not null check (length(btrim(alias)) > 0),
  lang text not null default 'en' check (lang in ('en', 'ar', 'abbr'))
);

create table public.tags (
  like public.medix_meta including defaults,
  name text not null check (length(btrim(name)) > 0)
);

create table public.topic_tags (
  like public.medix_meta including defaults,
  topic_id uuid not null,
  tag_id uuid not null,
  unique (topic_id, tag_id)
);

create table public.reviews (
  like public.medix_meta including defaults,
  topic_id uuid not null,
  reviewed_at timestamptz not null default now(),
  confidence smallint check (confidence between 1 and 3)
);

create table public.conflicts (
  like public.medix_meta including defaults,
  table_name text not null,
  record_id uuid not null,
  local_payload jsonb not null,
  server_version integer,
  resolved_at timestamptz
);

drop table public.medix_meta;

-- Keys, triggers, sync indexes, RLS and grants for every table.
do $$
declare
  t text;
  tables text[] := array['settings', 'specialties', 'topics', 'drug_details', 'sections', 'sources',
    'section_sources', 'links', 'captures', 'attachments', 'aliases', 'tags', 'topic_tags', 'reviews', 'conflicts'];
begin
  foreach t in array tables loop
    execute format('alter table public.%I add primary key (id)', t);
    execute format('alter table public.%I add constraint %I unique (id, owner_id)', t, t || '_id_owner_key');
    execute format('alter table public.%I add constraint %I foreign key (owner_id) references auth.users (id) on delete cascade', t, t || '_owner_fk');
    execute format('create index %I on public.%I (owner_id, updated_at)', t || '_sync_idx', t);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.medix_row_meta()', t || '_meta', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from public, anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (owner_id = (select auth.uid()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (owner_id = (select auth.uid()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (owner_id = (select auth.uid()))', t || '_delete', t);
  end loop;
end $$;

-- Future tables must never be readable by anon by default.
alter default privileges in schema public revoke all on tables from anon;

-- Cross-table references include owner_id, so a row can never point at another user's row.
do $$
declare r text[];
begin
  foreach r slice 1 in array array[
    ['topics', 'specialty_id', 'specialties', 'no action'],
    ['drug_details', 'topic_id', 'topics', 'cascade'],
    ['sections', 'topic_id', 'topics', 'cascade'],
    ['section_sources', 'section_id', 'sections', 'cascade'],
    ['section_sources', 'source_id', 'sources', 'cascade'],
    ['links', 'from_topic_id', 'topics', 'cascade'],
    ['links', 'from_section_id', 'sections', 'cascade'],
    ['links', 'to_topic_id', 'topics', 'cascade'],
    ['captures', 'source_id', 'sources', 'no action'],
    ['captures', 'specialty_id', 'specialties', 'no action'],
    ['captures', 'linked_topic_id', 'topics', 'no action'],
    ['captures', 'filed_section_id', 'sections', 'no action'],
    ['attachments', 'topic_id', 'topics', 'cascade'],
    ['attachments', 'section_id', 'sections', 'cascade'],
    ['attachments', 'capture_id', 'captures', 'cascade'],
    ['aliases', 'topic_id', 'topics', 'cascade'],
    ['topic_tags', 'topic_id', 'topics', 'cascade'],
    ['topic_tags', 'tag_id', 'tags', 'cascade'],
    ['reviews', 'topic_id', 'topics', 'cascade']
  ] loop
    execute format('alter table public.%I add constraint %I foreign key (%I, owner_id) references public.%I (id, owner_id) on delete %s',
      r[1], r[1] || '_' || r[2] || '_fk', r[2], r[3], r[4]);
  end loop;
end $$;

-- Lookup indexes (soft-deleted rows excluded from uniqueness).
create unique index topics_title_uq on public.topics (owner_id, type, lower(title)) where deleted_at is null;
create unique index tags_name_uq on public.tags (owner_id, lower(name)) where deleted_at is null;
create unique index aliases_uq on public.aliases (owner_id, topic_id, lower(alias)) where deleted_at is null;
create index aliases_lookup_idx on public.aliases (owner_id, lower(alias));
create index topics_specialty_idx on public.topics (owner_id, specialty_id);
create index sections_topic_idx on public.sections (topic_id, position);
create index links_to_idx on public.links (owner_id, to_topic_id);
create index links_from_idx on public.links (owner_id, from_topic_id);
create index captures_status_idx on public.captures (owner_id, status);

-- Private storage: files live under <user id>/..., only that user can touch them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy medix_attachments_select on storage.objects for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy medix_attachments_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy medix_attachments_update on storage.objects for update to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy medix_attachments_delete on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
