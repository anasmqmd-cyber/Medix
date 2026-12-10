import type { JSONContent } from '@tiptap/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { SourceSheet, SpecialtySheet, TopicSheet } from '../components/MetaSheets';
import { RichEditor } from '../editor/RichEditor';
import { useLang } from '../lib/lang';
import { localUpsert } from '../lib/sync/local';
import { useSync } from '../lib/sync/SyncProvider';
import { lookupTopics, titleIndex } from '../lib/topics';

type Meta = { source_id: string | null; specialty_id: string | null; linked_topic_id: string | null };
type Sheet = null | 'source' | 'specialty' | 'topic';

const isDoc = (v: unknown): v is JSONContent => typeof v === 'object' && v !== null && (v as { type?: string }).type === 'doc';

// Full-screen writing page. Everything typed is saved on the device as you go and queued for upload.
export function Capture({ id }: { id: string | null }) {
  const { t } = useLang();
  const { controller, status } = useSync();
  const db = controller.db;

  const [captureId] = useState(() => id ?? crypto.randomUUID());
  const [ready, setReady] = useState(!id);
  const [initial, setInitial] = useState<JSONContent | null>(null);
  const [title, setTitle] = useState('');
  const [meta, setMeta] = useState<Meta>({ source_id: null, specialty_id: null, linked_topic_id: null });
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [sheet, setSheet] = useState<Sheet>(null);

  const exists = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<{ json: JSONContent | null; text: string; title: string; meta: Meta }>({
    json: null, text: '', title: '', meta: { source_id: null, specialty_id: null, linked_topic_id: null },
  });
  const titles = useRef<Map<string, string>>(new Map());

  // Open an existing note.
  useEffect(() => {
    if (!id) return;
    let alive = true;
    void db.captures.get(id).then((row) => {
      if (!alive) return;
      if (row) {
        exists.current = true;
        const m: Meta = {
          source_id: (row.source_id as string | null) ?? null,
          specialty_id: (row.specialty_id as string | null) ?? null,
          linked_topic_id: (row.linked_topic_id as string | null) ?? null,
        };
        const body = isDoc(row.body) ? row.body : null;
        latest.current = { json: body, text: String(row.body_text ?? ''), title: String(row.title ?? ''), meta: m };
        setInitial(body);
        setTitle(latest.current.title);
        setMeta(m);
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [db, id]);

  // Titles of existing topics, so a typed [[Title]] links to the right one.
  useEffect(() => {
    void titleIndex(db).then((m) => {
      titles.current = m;
    });
  }, [db, status.rev]);

  const saveNow = useCallback(async () => {
    window.clearTimeout(timer.current);
    const cur = latest.current;
    const hasContent = cur.text.trim().length > 0 || cur.title.trim().length > 0;
    if (!hasContent && !exists.current) return;
    setSaved('saving');
    await localUpsert(db, 'captures', {
      id: captureId,
      title: cur.title.trim() || null,
      body: cur.json ?? {},
      body_text: cur.text,
      dir: 'auto',
      ...(exists.current ? {} : { status: 'inbox' }),
      ...cur.meta,
    });
    exists.current = true;
    controller.notifyLocalChange();
    setSaved('saved');
  }, [captureId, controller, db]);

  const schedule = useCallback(() => {
    setSaved('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void saveNow(), 600);
  }, [saveNow]);

  // Never lose text: save when the app is hidden or this page closes.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void saveNow();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      void saveNow();
    };
  }, [saveNow]);

  function changeMeta(patch: Partial<Meta>) {
    const next = { ...latest.current.meta, ...patch };
    latest.current.meta = next;
    setMeta(next);
    setSheet(null);
    void saveNow();
  }

  async function leave() {
    await saveNow();
    window.location.hash = '#/home';
  }

  const chip = (label: string, on: boolean, open: Sheet) => (
    <button type="button" className={'fmt wide' + (on ? ' on' : '')} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => setSheet(open)}>
      {label}
      {on ? ' ✓' : ''}
    </button>
  );

  return (
    <div className="capture">
      <header className="capture-top">
        <button type="button" className="icon-btn" aria-label={t('close')} onClick={() => void leave()}>
          <Icon name="close" />
        </button>
        <span className="muted small">{saved === 'saving' ? t('savingState') : saved === 'saved' ? t('savedState') : ''}</span>
        <button type="button" className="link-btn" onClick={() => void leave()}>{t('done')}</button>
      </header>

      {ready && (
        <div className="capture-body">
          <input
            className="title-input"
            dir="auto"
            placeholder={t('titleOptional')}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              latest.current.title = e.target.value;
              schedule();
            }}
          />
          <RichEditor
            initialContent={initial}
            placeholder={t('writePlaceholder')}
            autofocus={!id}
            resolveTitle={(ti) => titles.current.get(ti.trim().toLowerCase()) ?? null}
            lookup={(q) => lookupTopics(db, q)}
            onChange={(json, text) => {
              latest.current.json = json;
              latest.current.text = text;
              schedule();
            }}
            toolbarExtra={
              <>
                {chip(t('source'), meta.source_id !== null, 'source')}
                {chip(t('specialty'), meta.specialty_id !== null, 'specialty')}
                {chip(t('linkTopic'), meta.linked_topic_id !== null, 'topic')}
              </>
            }
          />
        </div>
      )}

      {sheet === 'source' && (
        <SourceSheet db={db} sourceId={meta.source_id} onClose={() => setSheet(null)} onSaved={(sid) => changeMeta({ source_id: sid })} />
      )}
      {sheet === 'specialty' && (
        <SpecialtySheet db={db} userId={controller.userId} current={meta.specialty_id} onClose={() => setSheet(null)} onPick={(sid) => changeMeta({ specialty_id: sid })} />
      )}
      {sheet === 'topic' && (
        <TopicSheet db={db} current={meta.linked_topic_id} onClose={() => setSheet(null)} onPick={(tid) => changeMeta({ linked_topic_id: tid })} />
      )}
    </div>
  );
}
