import { Icon } from '../components/Icon';
import { useLang } from '../lib/lang';

// Full-screen writing page (layout only in step 2: no tab bar, close at the start side).
export function Capture() {
  const { t } = useLang();
  return (
    <div className="capture">
      <header className="capture-top">
        <a href="#/home" className="icon-btn" aria-label={t('close')}>
          <Icon name="close" />
        </a>
        <h1>{t('newNote')}</h1>
        <span className="spacer" />
      </header>
      <div className="capture-body">
        <p className="notice">{t('captureNotice')}</p>
      </div>
    </div>
  );
}
