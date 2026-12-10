import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { MedixDB } from './db';
import { pullAll, pushAll, syncOnce } from './engine';
import { localUpsert, resolveUseMine } from './local';
import type { Cursor, Remote, RemoteError, Row, SyncTable } from './types';

let counter = 0;
const newDb = () => new MedixDB(`test-${++counter}-${Math.random()}`);
const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

// In-memory stand-in for the server: same rules (version check, keyset paging, unique ids).
class FakeRemote implements Remote {
  tables = new Map<SyncTable, Map<string, Row>>();
  down = false;
  clock = 0;
  afterInsert?: () => Promise<void>;

  private stamp(): string {
    this.clock += 1;
    return `2026-01-01T00:00:00.${String(this.clock).padStart(6, '0')}+00:00`;
  }
  private tbl(t: SyncTable): Map<string, Row> {
    if (!this.tables.has(t)) this.tables.set(t, new Map());
    return this.tables.get(t) as Map<string, Row>;
  }
  private netErr(): RemoteError {
    return { message: 'Failed to fetch', network: true };
  }
  get(t: SyncTable, id: string): Row | undefined {
    return this.tbl(t).get(id);
  }
  all(t: SyncTable): Row[] {
    return [...this.tbl(t).values()];
  }
  // Simulates another device changing the row.
  edit(t: SyncTable, id: string, patch: Record<string, unknown>): void {
    const row = this.tbl(t).get(id) as Row;
    this.tbl(t).set(id, { ...row, ...patch, version: row.version + 1, updated_at: this.stamp() });
  }
  seed(t: SyncTable, rows: Row[]): void {
    for (const r of rows) this.tbl(t).set(r.id, r);
  }

  async insert(t: SyncTable, row: Record<string, unknown>) {
    if (this.down) return { row: null, error: this.netErr() };
    const id = row.id as string;
    if (this.tbl(t).has(id)) return { row: null, error: { message: 'duplicate key', code: '23505' } };
    const stored = { ...row, owner_id: 'u1', version: 1, updated_at: this.stamp() } as Row;
    this.tbl(t).set(id, stored);
    if (this.afterInsert) await this.afterInsert();
    return { row: stored, error: null };
  }
  async update(t: SyncTable, id: string, baseVersion: number, patch: Record<string, unknown>) {
    if (this.down) return { row: null, error: this.netErr() };
    const cur = this.tbl(t).get(id);
    if (!cur || cur.version !== baseVersion) return { row: null, error: null };
    const next = { ...cur, ...patch, id, owner_id: cur.owner_id, version: cur.version + 1, updated_at: this.stamp() } as Row;
    this.tbl(t).set(id, next);
    return { row: next, error: null };
  }
  async fetchById(t: SyncTable, id: string) {
    if (this.down) return { row: null, error: this.netErr() };
    return { row: this.tbl(t).get(id) ?? null, error: null };
  }
  async pull(t: SyncTable, cursor: Cursor | null, limit: number) {
    if (this.down) return { rows: [], error: this.netErr() };
    const rows = this.all(t)
      .filter((r) => !cursor || r.updated_at > cursor.updated_at || (r.updated_at === cursor.updated_at && r.id > cursor.id))
      .sort((a, b) => (a.updated_at === b.updated_at ? a.id.localeCompare(b.id) : a.updated_at.localeCompare(b.updated_at)))
      .slice(0, limit);
    return { rows, error: null };
  }
}

describe('offline create and upload', () => {
  it('saves locally with a queued upload, then uploads and adopts the server row', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'Topic A' });
    expect(await db.outbox.count()).toBe(1);
    expect((await db.topics.get(ID(1)))?.version).toBe(0);

    const s = await syncOnce(db, remote);
    expect(s.push.pushed).toBe(1);
    expect(remote.get('topics', ID(1))?.title).toBe('Topic A');
    expect(remote.get('topics', ID(1))?.version).toBe(1);
    expect((await db.topics.get(ID(1)))?.version).toBe(1);
    expect(await db.outbox.count()).toBe(0);
  });

  it('uploads an edit on top of the right version', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'A' });
    await syncOnce(db, remote);
    await localUpsert(db, 'topics', { id: ID(1), title: 'A2' });
    await syncOnce(db, remote);
    expect(remote.get('topics', ID(1))?.title).toBe('A2');
    expect(remote.get('topics', ID(1))?.version).toBe(2);
    expect(await db.outbox.count()).toBe(0);
  });

  it('merges several offline edits of a new row into one upload', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'A' });
    await localUpsert(db, 'topics', { id: ID(1), title: 'B' });
    await localUpsert(db, 'topics', { id: ID(1), favorite: true });
    expect(await db.outbox.count()).toBe(1);
    await syncOnce(db, remote);
    const r = remote.get('topics', ID(1));
    expect(r?.title).toBe('B');
    expect(r?.favorite).toBe(true);
    expect(r?.version).toBe(1);
  });
});

describe('network trouble', () => {
  it('keeps queued changes when the network is down, then uploads later', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'A' });
    remote.down = true;
    const s = await syncOnce(db, remote);
    expect(s.push.stopped).toBe('network');
    expect(await db.outbox.count()).toBe(1);
    remote.down = false;
    await syncOnce(db, remote);
    expect(await db.outbox.count()).toBe(0);
    expect(remote.get('topics', ID(1))).toBeDefined();
  });

  it('does not create a duplicate when the reply to an insert was lost', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'A' });
    remote.seed('topics', [
      { id: ID(1), type: 'disease', title: 'A', owner_id: 'u1', version: 1, updated_at: '2026-01-01T00:00:00.000001+00:00', created_at: 'x', deleted_at: null },
    ]);
    const s = await pushAll(db, remote);
    expect(s.pushed).toBe(1);
    expect(remote.all('topics')).toHaveLength(1);
    expect(await db.outbox.count()).toBe(0);
  });
});

describe('edits made during an upload', () => {
  it('keeps the newer edit queued instead of losing it', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'First' });
    remote.afterInsert = async () => {
      remote.afterInsert = undefined;
      await localUpsert(db, 'topics', { id: ID(1), title: 'Second' });
    };
    await syncOnce(db, remote);
    expect(await db.outbox.count()).toBe(1);
    expect((await db.topics.get(ID(1)))?.title).toBe('Second');
    await syncOnce(db, remote);
    expect(remote.get('topics', ID(1))?.title).toBe('Second');
    expect(remote.get('topics', ID(1))?.version).toBe(2);
    expect(await db.outbox.count()).toBe(0);
  });
});

describe('conflicts', () => {
  async function setup() {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'Original' });
    await syncOnce(db, remote);
    return { db, remote };
  }

  it('keeps my version aside and lets the server version stand', async () => {
    const { db, remote } = await setup();
    await localUpsert(db, 'topics', { id: ID(1), title: 'Mine' }); // offline edit
    remote.edit('topics', ID(1), { title: 'Theirs' }); // other device
    const s = await syncOnce(db, remote);
    expect(s.push.conflicts).toBe(1);
    expect((await db.topics.get(ID(1)))?.title).toBe('Theirs');
    const open = await db.conflicts.filter((c) => !c.resolved_at).toArray();
    expect(open).toHaveLength(1);
    expect((open[0].local_payload as { title: string }).title).toBe('Mine');
    expect(open[0].record_id).toBe(ID(1));
    // the conflict copy itself is uploaded on the next round
    await syncOnce(db, remote);
    expect(remote.all('conflicts')).toHaveLength(1);
    expect(await db.outbox.count()).toBe(0);
  });

  it('"use my version" re-applies my edit on top of the server version', async () => {
    const { db, remote } = await setup();
    await localUpsert(db, 'topics', { id: ID(1), title: 'Mine' });
    remote.edit('topics', ID(1), { title: 'Theirs' });
    await syncOnce(db, remote);
    const conflict = (await db.conflicts.filter((c) => !c.resolved_at).toArray())[0];
    await resolveUseMine(db, conflict);
    await syncOnce(db, remote);
    await syncOnce(db, remote);
    expect(remote.get('topics', ID(1))?.title).toBe('Mine');
    expect(await db.conflicts.filter((c) => !c.resolved_at).count()).toBe(0);
    expect(await db.outbox.count()).toBe(0);
  });
});

describe('pull', () => {
  const mk = (id: number, updated: string, extra: Record<string, unknown> = {}): Row => ({
    id: ID(id), type: 'disease', title: `T${id}`, owner_id: 'u1', version: 1,
    created_at: updated, updated_at: updated, deleted_at: null, ...extra,
  });

  it('pages through rows that share the same timestamp without skipping any', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    const t1 = '2026-02-01T00:00:00.000001+00:00';
    const t2 = '2026-02-01T00:00:00.000002+00:00';
    remote.seed('topics', [mk(1, t1), mk(2, t1), mk(3, t1), mk(4, t2), mk(5, t2)]);
    const s = await pullAll(db, remote, 2);
    expect(s.stopped).toBeNull();
    expect(await db.topics.count()).toBe(5);
  });

  it('keeps deleted rows as hidden records', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    remote.seed('topics', [mk(1, '2026-02-01T00:00:00.000001+00:00', { deleted_at: '2026-02-02T00:00:00+00:00' })]);
    await pullAll(db, remote);
    expect((await db.topics.get(ID(1)))?.deleted_at).not.toBeNull();
  });

  it('never overwrites a local edit that has not been uploaded yet', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    await localUpsert(db, 'topics', { id: ID(1), type: 'disease', title: 'Original' });
    await syncOnce(db, remote);
    await localUpsert(db, 'topics', { id: ID(1), title: 'Mine' });
    remote.edit('topics', ID(1), { title: 'Theirs' });
    await pullAll(db, remote);
    expect((await db.topics.get(ID(1)))?.title).toBe('Mine');
  });

  it('is repeatable: pulling twice changes nothing', async () => {
    const db = newDb();
    const remote = new FakeRemote();
    remote.seed('topics', [mk(1, '2026-02-01T00:00:00.000001+00:00')]);
    await pullAll(db, remote);
    const again = await pullAll(db, remote);
    expect(again.pulled).toBe(0);
    expect(await db.topics.count()).toBe(1);
  });
});
