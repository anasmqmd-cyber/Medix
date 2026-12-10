import Dexie, { type DexieOptions, type Table } from 'dexie';
import { SYNC_TABLES, type OutboxEntry, type Row, type SyncTable } from './types';

const base = 'id, updated_at, deleted_at';
const extra: Partial<Record<SyncTable, string>> = {
  topics: ', type',
  sections: ', topic_id',
  links: ', from_topic_id, to_topic_id',
  captures: ', status',
  aliases: ', topic_id',
  attachments: ', topic_id, section_id, capture_id',
  section_sources: ', section_id, source_id',
  topic_tags: ', topic_id, tag_id',
  reviews: ', topic_id',
  drug_details: ', topic_id',
  conflicts: ', record_id',
};

export class MedixDB extends Dexie {
  declare topics: Table<Row, string>;
  declare conflicts: Table<Row, string>;
  declare captures: Table<Row, string>;
  declare specialties: Table<Row, string>;
  declare sources: Table<Row, string>;
  declare aliases: Table<Row, string>;
  declare outbox: Table<OutboxEntry, number>;
  declare meta: Table<{ key: string; value: unknown }, string>;

  constructor(name: string, options?: DexieOptions) {
    super(name, options);
    const stores: Record<string, string> = {};
    for (const t of SYNC_TABLES) stores[t] = base + (extra[t] ?? '');
    stores.outbox = '++seq, [table+id]';
    stores.meta = 'key';
    this.version(1).stores(stores);
  }
}

// One database per signed-in user, so data from one account is never visible to another on the same device.
const open = new Map<string, MedixDB>();
export function getDb(userId: string): MedixDB {
  let db = open.get(userId);
  if (!db) {
    db = new MedixDB(`medix-${userId}`);
    open.set(userId, db);
  }
  return db;
}
