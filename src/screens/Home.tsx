import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useLang } from '../lib/lang';
import { useSync } from '../lib/sync/SyncProvider';

export function Home() {
  const { t } = useLang();
  const { controller, status } = useSync();
  const [inbox, setInbox] = useState(0);

  useEffect(() => {
    let alive = true;
    void controller.db.captures
      .filter((r) => !r.deleted_at && r.status === 'inbox')
      .count()
      .then((n) => {
        if (alive) setInbox(n);
      });
    return () => {
      alive = false;
    };
  }, [controller, status.rev]);

  return (
    <>
      <a href="#/search" className="searchbar">
        <Icon name="search" size={18} />
        <span>{t('searchPlaceholder')}</span>
      </a>
      <a href="#/inbox" className="card row inbox-card">
        <span>{t('notesToOrganize', { n: inbox })}</span>
        <span className="chev muted">›</span>
      </a>
      {(['dueForReview', 'recent', 'favorites'] as const).map((k) => (
        <section key={k}>
          <h2>{t(k)}</h2>
          <div className="card empty-sm">{t('nothingYet')}</div>
        </section>
      ))}
    </>
  );
}
