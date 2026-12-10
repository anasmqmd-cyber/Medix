import type { MedixDB } from './db';
import { localUpsert } from './local';
import { SYNC_TABLES, type Cursor, type OutboxEntry, type Remote, type RemoteError, type Row, type SyncTable } from './types';

export const DEFAULT_PAGE = 500;

type Outcome = 'pushed' | 'conflict' | 'failed' | 'network' | 'auth';
export type PushSummary = { pushed: number; conflicts: number; failed: number; stopped: 'network' | 'auth' | null };
export type PullSummary = { pulled: number; stopped: 'network' | 'auth' | 'error' | null; error?: string };
export type SyncSummary = { push: PushSummary; pull: PullSummary | null };

function withoutCreated(payload: Record<string, unknown>): Record<string, unknown> {
  const p = { ...payload };
  delete p.created_at;
  return p;
}

async function failure(db: MedixDB, e: OutboxEntry, err: RemoteError): Promise<Outcome> {
  if (err.network) return 'network';
  if (err.auth) return 'auth';
  await db.outbox.update(e.seq as number, { attempts: e.attempts + 1, lastError: err.message });
  return 'failed';
}

async function finishPush(db: MedixDB, e: OutboxEntry, sentRev: number, serverRow: Row): Promise<void> {
  const tbl = db.table<Row, string>(e.table);
  await db.transaction('rw', [tbl, db.outbox], async () => {
    const cur = await db.outbox.get(e.seq as number);
    if (cur && cur.rev !== sentRev) {
      // Edited while uploading: keep the newer local row and queue it on top of the new server version.
      const local = await tbl.get(e.id);
      if (local) await tbl.put({ ...local, version: serverRow.version });
      await db.outbox.update(cur.seq as number, { baseVersion: serverRow.version, attempts: 0, lastError: undefined });
      return;
    }
    await tbl.put(serverRow);
    if (cur) await db.outbox.delete(cur.seq as number);
  });
}

// The server changed the row since we last saw it. The server copy becomes the live row and your version is kept aside.
async function recordConflict(db: MedixDB, e: OutboxEntry, serverRow: Row): Promise<void> {
  await db.transaction('rw', [db.table(e.table), db.conflicts, db.outbox], async () => {
    const cur = await db.outbox.get(e.seq as number);
    await localUpsert(db, 'conflicts', {
      id: crypto.randomUUID(),
      table_name: e.table,
      record_id: e.id,
      local_payload: cur ? cur.payload : e.payload,
      server_version: serverRow.version,
    });
    await db.table<Row, string>(e.table).put(serverRow);
    if (cur) await db.outbox.delete(cur.seq as number);
  });
}

async function pushOne(db: MedixDB, remote: Remote, e: OutboxEntry): Promise<Outcome> {
  const sentRev = e.rev;
  let result: { row: Row | null; error: RemoteError | null };

  if (e.baseVersion === null) {
    result = await remote.insert(e.table, e.payload);
    if (result.error?.code === '23505') {
      // Either our earlier insert reached the server but the reply was lost, or another unique rule was hit.
      const found = await remote.fetchById(e.table, e.id);
      if (found.error) return failure(db, e, found.error);
      if (!found.row) return failure(db, e, result.error);
      result = await remote.update(e.table, e.id, found.row.version, withoutCreated(e.payload));
    }
  } else {
    result = await remote.update(e.table, e.id, e.baseVersion, withoutCreated(e.payload));
  }

  if (result.error) return failure(db, e, result.error);

  if (!result.row) {
    const server = await remote.fetchById(e.table, e.id);
    if (server.error) return failure(db, e, server.error);
    if (!server.row) return failure(db, e, { message: 'Row not found on the server' });
    await recordConflict(db, e, server.row);
    return 'conflict';
  }

  await finishPush(db, e, sentRev, result.row);
  return 'pushed';
}

export async function pushAll(db: MedixDB, remote: Remote): Promise<PushSummary> {
  const summary: PushSummary = { pushed: 0, conflicts: 0, failed: 0, stopped: null };
  const queued = await db.outbox.orderBy('seq').toArray();
  for (const item of queued) {
    const e = await db.outbox.get(item.seq as number); // may have changed or gone since the snapshot
    if (!e) continue;
    const outcome = await pushOne(db, remote, e);
    if (outcome === 'network' || outcome === 'auth') {
      summary.stopped = outcome;
      break;
    }
    if (outcome === 'pushed') summary.pushed += 1;
    else if (outcome === 'conflict') summary.conflicts += 1;
    else summary.failed += 1;
  }
  return summary;
}

async function getCursor(db: MedixDB, table: SyncTable): Promise<Cursor | null> {
  const m = await db.meta.get(`cursor:${table}`);
  return (m?.value as Cursor | undefined) ?? null;
}
async function setCursor(db: MedixDB, table: SyncTable, cursor: Cursor): Promise<void> {
  await db.meta.put({ key: `cursor:${table}`, value: cursor });
}

async function applyPulled(db: MedixDB, table: SyncTable, rows: Row[]): Promise<void> {
  const tbl = db.table<Row, string>(table);
  await db.transaction('rw', [tbl, db.outbox], async () => {
    for (const row of rows) {
      const pending = await db.outbox.where('[table+id]').equals([table, row.id]).first();
      if (pending) continue; // unsent local edits are never overwritten; a push settles them
      const local = await tbl.get(row.id);
      if (!local || row.version >= local.version) await tbl.put(row);
    }
  });
}

export async function pullAll(db: MedixDB, remote: Remote, pageSize = DEFAULT_PAGE): Promise<PullSummary> {
  let pulled = 0;
  for (const table of SYNC_TABLES) {
    let cursor = await getCursor(db, table);
    for (;;) {
      const res = await remote.pull(table, cursor, pageSize);
      if (res.error) {
        const stopped = res.error.network ? 'network' : res.error.auth ? 'auth' : 'error';
        return { pulled, stopped, error: res.error.message };
      }
      if (res.rows.length > 0) {
        await applyPulled(db, table, res.rows);
        pulled += res.rows.length;
        const last = res.rows[res.rows.length - 1];
        cursor = { updated_at: last.updated_at, id: last.id };
        await setCursor(db, table, cursor);
      }
      if (res.rows.length < pageSize) break;
    }
  }
  return { pulled, stopped: null };
}

export async function syncOnce(db: MedixDB, remote: Remote, pageSize = DEFAULT_PAGE): Promise<SyncSummary> {
  const push = await pushAll(db, remote);
  if (push.stopped) return { push, pull: null };
  const pull = await pullAll(db, remote, pageSize);
  return { push, pull };
}
