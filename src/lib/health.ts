import { supabase } from './supabase';

export type CheckResult = { ok: true; topics: number } | { ok: false; message: string };

// Reads the signed-in user's topic count. Row-level security means it can only ever count your own rows.
export async function checkConnection(): Promise<CheckResult> {
  const { count, error } = await supabase.from('topics').select('id', { count: 'exact', head: true });
  if (error) return { ok: false, message: error.message };
  return { ok: true, topics: count ?? 0 };
}
