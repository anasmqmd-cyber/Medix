import { Icon } from '../components/Icon';
import { useLang } from '../lib/lang';

export function Home() {
  const { t } = useLang();
  return (
    <>
      <a href="#/search" className="searchbar">
        <Icon name="search" size={18} />
        <span>{t('searchPlaceholder')}</span>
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
