import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import type { Remote, RemoteError, Row } from './types';

type Err = { message: string; code?: string } | null;

function toError(err: Err, status: number): RemoteError | null {
  if (!err) return null;
  const message = err.message ?? '';
  const network = status === 0 || /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(message);
  const auth = status === 401 || err.code === 'PGRST301' || /jwt/i.test(message);
  return { message, code: err.code, network, auth };
}

const down = (e: unknown): RemoteError => ({
  message: e instanceof Error ? e.message : 'Network error',
  network: true,
});

export function supabaseRemote(client: SupabaseClient = supabase): Remote {
  return {
    async insert(table, row) {
      try {
        const res = await client.from(table).insert(row).select().single();
        return { row: (res.data as Row | null) ?? null, error: toError(res.error, res.status) };
      } catch (e) {
        return { row: null, error: down(e) };
      }
    },
    async update(table, id, baseVersion, patch) {
      try {
        const res = await client.from(table).update(patch).eq('id', id).eq('version', baseVersion).select();
        const rows = (res.data as Row[] | null) ?? [];
        return { row: rows[0] ?? null, error: toError(res.error, res.status) };
      } catch (e) {
        return { row: null, error: down(e) };
      }
    },
    async fetchById(table, id) {
      try {
        const res = await client.from(table).select('*').eq('id', id).maybeSingle();
        return { row: (res.data as Row | null) ?? null, error: toError(res.error, res.status) };
      } catch (e) {
        return { row: null, error: down(e) };
      }
    },
    async pull(table, cursor, limit) {
      try {
        let q = client.from(table).select('*');
        if (cursor) {
          const t = cursor.updated_at;
          q = q.or(`updated_at.gt."${t}",and(updated_at.eq."${t}",id.gt.${cursor.id})`);
        }
        const res = await q.order('updated_at', { ascending: true }).order('id', { ascending: true }).limit(limit);
        return { rows: (res.data as Row[] | null) ?? [], error: toError(res.error, res.status) };
      } catch (e) {
        return { rows: [], error: down(e) };
      }
    },
  };
}
