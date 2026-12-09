-- Checks that attachment rows and storage files match. Prints "name|count" lines.
-- missing_files must be 0 (a row older than 1 day whose file does not exist).
-- orphan_files is informational (a file with no row; can happen briefly while offline sync catches up).
select 'missing_files|' || count(*)
from public.attachments a
where a.deleted_at is null
  and a.created_at < now() - interval '1 day'
  and not exists (select 1 from storage.objects o where o.bucket_id = 'attachments' and o.name = a.bucket_path);
select 'orphan_files|' || count(*)
from storage.objects o
where o.bucket_id = 'attachments'
  and o.name not like '%.emptyFolderPlaceholder'
  and not exists (select 1 from public.attachments a where a.bucket_path = o.name);
