import { useEffect, useState } from 'react';
import type { Key } from '../lib/i18n';
import { useLang } from '../lib/lang';
import { ensureSpecialties } from '../lib/seed';
import type { MedixDB } from '../lib/sync/db';
import { localUpsert } from '../lib/sync/local';
import type { Row } from '../lib/sync/types';
import { lookupTopics, type TopicHit } from '../lib/topics';
import { Sheet } from './Sheet';

const KINDS: { id: string; label: Key }[] = [
  { id: 'guideline', label: 'kindGuideline' },
  { id: 'book', label: 'kindBook' },
  { id: 'lecture', label: 'kindLecture' },
  { id: 'video', label: 'kindVideo' },
  { id: 'question_bank', label: 'kindQuestionBank' },
  { id: 'clinical', label: 'kindClinical' },
  { id: 'other', label: 'kindOther' },
];

export function SourceSheet({ db, sourceId, onSaved, onClose }: { db: MedixDB; sourceId: string | null; onSaved: (id: string | null) => void; onClose: () => void }) {
  const { t } = useLang();
  const [kind, setKind] = useState('book');
  const [name, setName] = useState('');
  const [detail, setDetail] = useState('');
  const [url, setUrl] = useState('');
  const [published, setPublished] = useState('');
  const [verified, setVerified] = useState('');
  const [urlBad, setUrlBad] = useState(false);

  useEffect(() => {
    if (!sourceId) return;
    void db.sources.get(sourceId).then((r) => {
      if (!r) return;
      setKind(String(r.kind ?? 'book'));
      setName(String(r.name ?? ''));
      setDetail(String(r.detail ?? ''));
      setUrl(String(r.url ?? ''));
      setPublished(String(r.published_at ?? ''));
      setVerified(String(r.last_verified_at ?? ''));
    });
  }, [db, sourceId]);

  async function save() {
    if (!name.trim()) return;
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
      setUrlBad(true);
      return;
    }
    const id = sourceId ?? crypto.randomUUID();
    await localUpsert(db, 'sources', {
      id,
      kind,
      name: name.trim(),
      detail: detail.trim() || null,
      url: url.trim() || null,
      published_at: published || null,
      last_verified_at: verified || null,
    });
    onSaved(id);
  }

  return (
    <Sheet title={t('source')} onClose={onClose}>
      <div className="chips">
        {KINDS.map((k) => (
          <button key={k.id} type="button" className="chip" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
            {t(k.label)}
          </button>
        ))}
      </div>
      <label className="field"><span>{t('sourceName')}</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>{t('sourceDetail')}</span><input value={detail} onChange={(e) => setDetail(e.target.value)} /></label>
      <label className="field">
        <span>{t('sourceUrl')}</span>
        <input dir="ltr" inputMode="url" autoCapitalize="none" value={url} onChange={(e) => { setUrl(e.target.value); setUrlBad(false); }} />
      </label>
      {urlBad && <p className="error small">{t('urlInvalid')}</p>}
      <div className="two">
        <label className="field"><span>{t('publishedOn')}</span><input type="date" value={published} onChange={(e) => setPublished(e.target.value)} /></label>
        <label className="field"><span>{t('verifiedOn')}</span><input type="date" value={verified} onChange={(e) => setVerified(e.target.value)} /></label>
      </div>
      <div className="btn-row">
        <button type="button" className="primary-btn" onClick={() => void save()} disabled={!name.trim()}>{t('save')}</button>
        {sourceId && <button type="button" className="link-btn" onClick={() => onSaved(null)}>{t('clear')}</button>}
      </div>
    </Sheet>
  );
}

export function SpecialtySheet({ db, userId, current, onPick, onClose }: { db: MedixDB; userId: string; current: string | null; onPick: (id: string | null) => void; onClose: () => void }) {
  const { t, lang } = useLang();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    let alive = true;
    void (async () => {
      await ensureSpecialties(db, userId);
      const all = await db.specialties.filter((r) => !r.deleted_at).toArray();
      all.sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));
      if (alive) setRows(all);
    })();
    return () => {
      alive = false;
    };
  }, [db, userId]);

  return (
    <Sheet title={t('specialty')} onClose={onClose}>
      <div className="list">
        {rows.map((r) => (
          <button key={r.id} type="button" className={'list-item' + (r.id === current ? ' on' : '')} onClick={() => onPick(r.id)}>
            {lang === 'ar' && r.name_ar ? String(r.name_ar) : String(r.name_en)}
          </button>
        ))}
      </div>
      {current && <button type="button" className="link-btn" onClick={() => onPick(null)}>{t('clear')}</button>}
    </Sheet>
  );
}

export function TopicSheet({ db, current, onPick, onClose }: { db: MedixDB; current: string | null; onPick: (id: string | null) => void; onClose: () => void }) {
  const { t } = useLang();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<TopicHit[]>([]);

  useEffect(() => {
    let alive = true;
    void lookupTopics(db, q, 20).then((h) => {
      if (alive) setHits(h);
    });
    return () => {
      alive = false;
    };
  }, [db, q]);

  return (
    <Sheet title={t('linkTopic')} onClose={onClose}>
      <input placeholder={t('searchTopics')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="list">
        {hits.length === 0 && <p className="muted">{t('noTopicsFound')}</p>}
        {hits.map((h) => (
          <button key={h.topicId ?? h.title} type="button" className={'list-item' + (h.topicId === current ? ' on' : '')} onClick={() => onPick(h.topicId)}>
            {h.title}
          </button>
        ))}
      </div>
      {current && <button type="button" className="link-btn" onClick={() => onPick(null)}>{t('clear')}</button>}
    </Sheet>
  );
}
