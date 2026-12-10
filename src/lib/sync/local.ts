import type { MedixDB } from './db';
import type { OutboxEntry, Row, SyncTable } from './types';

const SERVER_MANAGED = ['owner_id', 'updated_at', 'version'];

function payloadOf(row: Row): Record<string, unknown> {
  const p: Record<string, unknown> = { ...row };
  for (const k of SERVER_MANAGED) delete p[k];
  return p;
}

// Every local change goes through here: the row is saved on the device and queued for upload, in one transaction.
export async function localUpsert(db: MedixDB, table: SyncTable, input: Partial<Row> & { id: string }): Promise<Row> {
  const tbl = db.table<Row, string>(table);
  return db.transaction('rw', [tbl, db.outbox], async () => {
    const now = new Date().toISOString();
    const existing = await tbl.get(input.id);
    const row: Row = existing
      ? { ...existing, ...input, id: existing.id, created_at: existing.created_at, updated_at: now, version: existing.version }
      : { ...input, id: input.id, deleted_at: input.deleted_at ?? null, created_at: now, updated_at: now, version: 0 };
    const pending = await db.outbox.where('[table+id]').equals([table, input.id]).first();
    if (pending) {
      await db.outbox.update(pending.seq as number, { payload: payloadOf(row), rev: pending.rev + 1, attempts: 0, lastError: undefined });
    } else {
      const entry: OutboxEntry = {
        table, id: input.id, baseVersion: existing ? existing.version : null,
        payload: payloadOf(row), rev: 1, attempts: 0, createdAt: now,
      };
      await db.outbox.add(entry);
    }
    await tbl.put(row);
    return row;
  });
}

export function localSoftDelete(db: MedixDB, table: SyncTable, id: string): Promise<Row> {
  return localUpsert(db, table, { id, deleted_at: new Date().toISOString() });
}

// A conflict row keeps your version aside. These two settle it.
export async function resolveUseMine(db: MedixDB, conflict: Row): Promise<void> {
  const table = conflict.table_name as SyncTable;
  const id = conflict.record_id as string;
  const mine = { ...(conflict.local_payload as Record<string, unknown>) };
  delete mine.created_at;
  await localUpsert(db, table, { ...mine, id });
  await localUpsert(db, 'conflicts', { id: conflict.id, resolved_at: new Date().toISOString() });
}

export async function dismissConflict(db: MedixDB, conflict: Row): Promise<void> {
  await localUpsert(db, 'conflicts', { id: conflict.id, resolved_at: new Date().toISOString() });
}
