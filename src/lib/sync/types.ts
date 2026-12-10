export const SYNC_TABLES = [
  'specialties', 'topics', 'drug_details', 'sections', 'sources', 'section_sources', 'links',
  'captures', 'attachments', 'aliases', 'tags', 'topic_tags', 'reviews', 'conflicts',
] as const;
export type SyncTable = (typeof SYNC_TABLES)[number];

export type Row = {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  version: number;
  owner_id?: string;
  [column: string]: unknown;
};

// Position after the last pulled row. Kept as strings: timestamps have microseconds that a JS Date would cut.
export type Cursor = { updated_at: string; id: string };

export type RemoteError = { message: string; code?: string; network?: boolean; auth?: boolean };
type Reply<T> = { error: RemoteError | null } & T;

export interface Remote {
  insert(table: SyncTable, row: Record<string, unknown>): Promise<Reply<{ row: Row | null }>>;
  // Updates only if the server row still has baseVersion. row === null means nothing matched.
  update(table: SyncTable, id: string, baseVersion: number, patch: Record<string, unknown>): Promise<Reply<{ row: Row | null }>>;
  fetchById(table: SyncTable, id: string): Promise<Reply<{ row: Row | null }>>;
  pull(table: SyncTable, cursor: Cursor | null, limit: number): Promise<Reply<{ rows: Row[] }>>;
}

export type OutboxEntry = {
  seq?: number;
  table: SyncTable;
  id: string;
  baseVersion: number | null; // null = row was created locally and never uploaded
  payload: Record<string, unknown>;
  rev: number; // bumped on every local edit, so an edit made during an upload is never lost
  attempts: number;
  lastError?: string;
  createdAt: string;
};
