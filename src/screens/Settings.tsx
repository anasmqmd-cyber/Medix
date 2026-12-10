import { useCallback, useEffect, useState } from 'react';
import type { Key } from '../lib/i18n';
import { useLang } from '../lib/lang';
import { checkConnection, type CheckResult } from '../lib/health';
import { applyTheme, loadTheme, saveTheme, type Theme } from '../lib/settings';
import { supabase } from '../lib/supabase';
import { dismissConflict, localSoftDelete, localUpsert, resolveUseMine } from '../lib/sync/local';
import { useSync } from '../lib/sync/SyncProvider';
import type { Row } from '../lib/sync/types';

type Check = { state: 'idle' } | { state: 'checking' } | { state: 'done'; result: CheckResult };

const stateKey: Record<string, Key> = {
  idle: 'stateIdle',
  syncing: 'stateSyncing',
  offline: 'stateOffline',
  error: 'stateError',
  auth: 'stateAuth',
};

const TEST_PREFIX = 'Sync test';

export function Settings({ email }: { email: string }) {
  const { t, lang, setLang } = useLang();
  const { controller, status } = useSync();
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [check, setCheck] = useState<Check>({ state: 'idle' });
  const [localTopics, setLocalTopics] = useState(0);
  const [conflicts, setConflicts] = useState<Row[]>([]);

  const run = useCallback(async () => {
    setCheck({ state: 'checking' });
    try {
      setCheck({ state: 'done', result: await checkConnection() });
    } catch (e) {
      setCheck({ state: 'done', result: { ok: false, message: e instanceof Error ? e.message : 'error' } });
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const n = await controller.db.topics.filter((r) => !r.deleted_at).count();
      const open = await controller.db.conflicts.filter((r) => !r.deleted_at && !r.resolved_at).toArray();
      if (alive) {
        setLocalTopics(n);
        setConflicts(open);
      }
    })();
    return () => {
      alive = false;
    };
  }, [controller, status.rev]);

  function pickTheme(next: Theme) {
    saveTheme(next);
    applyTheme(next);
    setTheme(next);
  }

  const stamp = () => new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB');

  async function addTestTopic() {
    const tag = Math.random().toString(36).slice(2, 5);
    await localUpsert(controller.db, 'topics', { id: crypto.randomUUID(), type: 'disease', title: `${TEST_PREFIX} ${stamp()} ${tag}` });
    controller.notifyLocalChange();
  }
  async function editTestTopic() {
    const rows = await controller.db.topics.filter((r) => !r.deleted_at && String(r.title).startsWith(TEST_PREFIX)).toArray();
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (rows[0]) await localUpsert(controller.db, 'topics', { id: rows[0].id, title: `${TEST_PREFIX} edited ${stamp()}` });
    controller.notifyLocalChange();
  }
  async function removeTestTopics() {
    const rows = await controller.db.topics.filter((r) => !r.deleted_at && String(r.title).startsWith(TEST_PREFIX)).toArray();
    for (const r of rows) await localSoftDelete(controller.db, 'topics', r.id);
    controller.notifyLocalChange();
  }
  async function useMine(c: Row) {
    await resolveUseMine(controller.db, c);
    controller.notifyLocalChange();
  }
  async function dismiss(c: Row) {
    await dismissConflict(controller.db, c);
    controller.notifyLocalChange();
  }

  const themes: { id: Theme; label: string }[] = [
    { id: 'system', label: t('themeSystem') },
    { id: 'light', label: t('themeLight') },
    { id: 'dark', label: t('themeDark') },
  ];

  return (
    <>
      <section>
        <h2>{t('account')}</h2>
        <div className="card row">
          <span dir="ltr" className="muted">{email}</span>
          <button className="link-btn" onClick={() => void supabase.auth.signOut()}>
            {t('signOut')}
          </button>
        </div>
      </section>

      <section>
        <h2>{t('syncTitle')}</h2>
        <div className="card stack">
          <p>{t(stateKey[status.state])}</p>
          <p className="muted small">{t('pendingCount', { n: status.pending })}</p>
          {status.failed > 0 && <p className="error small">{t('failedCount', { n: status.failed })}</p>}
          <p className="muted small">{t('localTopics', { n: localTopics })}</p>
          <p className="muted small">
            {status.lastSyncAt ? t('lastSync', { time: new Date(status.lastSyncAt).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB') }) : t('neverSynced')}
          </p>
          {status.lastError && <p className="error small" dir="ltr">{status.lastError}</p>}
          <button className="link-btn" onClick={() => controller.request(0)}>{t('syncNow')}</button>
        </div>
      </section>

      <section>
        <h2>{t('conflictsTitle')}</h2>
        <div className="card stack">
          {conflicts.length === 0 && <p className="muted">{t('noConflicts')}</p>}
          {conflicts.map((c) => (
            <div key={c.id}>
              <p className="small">{t('conflictInfo', { table: String(c.table_name) })}</p>
              <div className="btn-row">
                <button className="link-btn" onClick={() => void useMine(c)}>{t('useMine')}</button>
                <button className="link-btn" onClick={() => void dismiss(c)}>{t('dismiss')}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{t('devTools')}</h2>
        <div className="card btn-row">
          <button className="link-btn" onClick={() => void addTestTopic()}>{t('addTestTopic')}</button>
          <button className="link-btn" onClick={() => void editTestTopic()}>{t('editTestTopic')}</button>
          <button className="link-btn" onClick={() => void removeTestTopics()}>{t('removeTestTopics')}</button>
        </div>
      </section>

      <section>
        <h2>{t('language')}</h2>
        <div className="segmented">
          <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>{t('english')}</button>
          <button aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>{t('arabic')}</button>
        </div>
      </section>

      <section>
        <h2>{t('theme')}</h2>
        <div className="segmented">
          {themes.map((o) => (
            <button key={o.id} aria-pressed={theme === o.id} onClick={() => pickTheme(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{t('connection')}</h2>
        <div className="card">
          {check.state === 'checking' && <p>{t('checking')}</p>}
          {check.state === 'done' && check.result.ok && (
            <>
              <p>{t('connected')}</p>
              <p className="muted">{t('topicsCount', { n: check.result.topics })}</p>
            </>
          )}
          {check.state === 'done' && !check.result.ok && (
            <>
              <p className="error">{t('connectionFailed')}</p>
              <p className="muted" dir="ltr">{check.result.message}</p>
            </>
          )}
          <button className="link-btn" onClick={() => void run()}>{t('checkConnection')}</button>
        </div>
      </section>
    </>
  );
}
