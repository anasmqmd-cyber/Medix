-- RLS and storage isolation tests. Runs inside a transaction and rolls back.
-- Safe for a throwaway or staging database; do not run against production.
begin;
insert into auth.users (id, email) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a@test.local'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'b@test.local');

-- 1. Every public table: RLS enabled and forced, four policies, no anon privileges.
do $$
declare r record;
begin
  for r in
    select c.relname, c.relrowsecurity, c.relforcerowsecurity,
           (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as npol
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
  loop
    if not r.relrowsecurity or not r.relforcerowsecurity then
      raise exception 'FAIL: RLS not enabled and forced on %', r.relname;
    end if;
    if r.npol < 4 then raise exception 'FAIL: % has only % policies', r.relname, r.npol; end if;
    if has_table_privilege('anon', 'public.' || quote_ident(r.relname), 'select,insert,update,delete') then
      raise exception 'FAIL: anon has privileges on %', r.relname;
    end if;
  end loop;
end $$;

-- 2. Behaviour as two different users and as anon.
do $$
declare
  a constant uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  b constant uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  tid uuid; n integer; v integer; ttl text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.topics (type, title) values ('disease', 'Test topic') returning id into tid;
  insert into public.sections (topic_id, heading) values (tid, 'Section');
  update public.topics set title = 'Test topic v2' where id = tid;
  select version into v from public.topics where id = tid;
  if v <> 2 then raise exception 'FAIL: version not incremented (%)', v; end if;

  begin
    update public.topics set owner_id = b where id = tid;
    raise exception 'FAIL: owner_id was changed';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.attachments (topic_id, name, mime, bucket_path) values (tid, 'x', 'image/png', b || '/x.png');
    raise exception 'FAIL: attachment path outside own folder accepted';
  exception when check_violation then null; end;

  insert into storage.objects (bucket_id, name, owner) values ('attachments', a || '/ok.png', a);
  begin
    insert into storage.objects (bucket_id, name, owner) values ('attachments', b || '/bad.png', a);
    raise exception 'FAIL: wrote into another user folder';
  exception when insufficient_privilege then null; end;

  -- user B sees and changes nothing of A
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.topics; if n <> 0 then raise exception 'FAIL: B can read A topics'; end if;
  select count(*) into n from public.sections; if n <> 0 then raise exception 'FAIL: B can read A sections'; end if;
  select count(*) into n from storage.objects; if n <> 0 then raise exception 'FAIL: B can list A files'; end if;
  update public.topics set title = 'hacked' where id = tid;
  get diagnostics n = row_count; if n <> 0 then raise exception 'FAIL: B updated A topic'; end if;
  delete from public.topics where id = tid;
  get diagnostics n = row_count; if n <> 0 then raise exception 'FAIL: B deleted A topic'; end if;

  begin
    insert into public.topics (owner_id, type, title) values (a, 'disease', 'spoof');
    raise exception 'FAIL: spoofed owner insert succeeded';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.sections (topic_id, heading) values (tid, 'cross-user reference');
    raise exception 'FAIL: B attached a section to A topic';
  exception when foreign_key_violation then null; end;

  -- anon gets nothing
  reset role;
  set local role anon;
  begin
    perform 1 from public.topics limit 1;
    raise exception 'FAIL: anon can query topics';
  exception when insufficient_privilege then null; end;
  select count(*) into n from storage.objects; if n <> 0 then raise exception 'FAIL: anon can list files'; end if;

  -- A's data is untouched
  reset role;
  select title into ttl from public.topics where id = tid;
  if ttl <> 'Test topic v2' then raise exception 'FAIL: A topic was modified (%)', ttl; end if;
  raise notice 'ALL RLS TESTS PASSED';
end $$;
rollback;
select 'ALL RLS TESTS PASSED - test data rolled back' as result;
