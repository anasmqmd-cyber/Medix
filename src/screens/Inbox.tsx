import { useEffect, useState } from 'react';
import { useLang } from '../lib/lang';
import { localSoftDelete, localUpsert } from '../lib/sync/local';
import { useSync } from '../lib/sync/SyncProvider';
import type { Row } from '../lib/sync/types';

export function Inbox() {
  const { t, lang } = useLang();
  const { controller, status } = useSync();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    let alive = true;
    void controller.db.captures
      .filter((r) => !r.deleted_at && r.status === 'inbox')
      .toArray()
      .then((all) => {
        all.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
        if (alive) setRows(all);
      });
    return () => {
      alive = false;
    };
  }, [controller, status.rev]);

  async function archive(id: string) {
    await localUpsert(controller.db, 'captures', { id, status: 'archived' });
    controller.notifyLocalChange();
  }
  async function remove(id: string) {
    await localSoftDelete(controller.db, 'captures', id);
    controller.notifyLocalChange();
  }

  if (rows.length === 0) return <div className="card empty">{t('inboxEmpty')}</div>;

  return (
    <div className="stack">
      {rows.map((r) => {
        const preview = String(r.body_text ?? '').trim().slice(0, 160);
        return (
          <article key={r.id} className="card note">
            <a href={`#/capture/${r.id}`} className="note-main">
              <strong dir="auto">{r.title ? String(r.title) : t('untitled')}</strong>
              {preview && <p className="muted small" dir="auto">{preview}</p>}
              <span className="muted small">{new Date(r.updated_at).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</span>
            </a>
            <div className="btn-row">
              <button type="button" className="link-btn" onClick={() => void archive(r.id)}>{t('archive')}</button>
              <button type="button" className="link-btn" onClick={() => void remove(r.id)}>{t('delete')}</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
