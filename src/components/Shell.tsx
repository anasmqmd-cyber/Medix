import type { ReactNode } from 'react';
import { useLang } from '../lib/lang';
import type { Key } from '../lib/i18n';
import type { Route } from '../lib/router';
import { Icon, type IconName } from './Icon';

export type ShellRoute = Exclude<Route, 'capture'>;

const items: { route: ShellRoute; icon: IconName; label: Key }[] = [
  { route: 'home', icon: 'home', label: 'home' },
  { route: 'library', icon: 'library', label: 'library' },
  { route: 'inbox', icon: 'inbox', label: 'inbox' },
  { route: 'search', icon: 'search', label: 'search' },
];

export function Shell({ route, children }: { route: ShellRoute; children: ReactNode }) {
  const { t } = useLang();
  const title = route === 'home' ? t('appName') : t(route);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">{t('appName')}</div>
        <nav aria-label="Main">
          {items.map((i) => (
            <a key={i.route} href={'#/' + i.route} className={'nav-item' + (route === i.route ? ' active' : '')}>
              <Icon name={i.icon} />
              <span>{t(i.label)}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a href="#/settings" className={'nav-item' + (route === 'settings' ? ' active' : '')}>
            <Icon name="settings" />
            <span>{t('settings')}</span>
          </a>
          <a href="#/capture" className="primary-btn">
            <Icon name="pencil" size={20} />
            <span>{t('newNote')}</span>
          </a>
        </div>
      </aside>

      <main className="main">
        <header className="top">
          <h1>{title}</h1>
          {route !== 'settings' && (
            <a href="#/settings" className="icon-btn" aria-label={t('settings')}>
              <Icon name="settings" />
            </a>
          )}
        </header>
        <div className="content">{children}</div>
      </main>

      <nav className="tabbar" aria-label="Main">
        {items.map((i) => (
          <a key={i.route} href={'#/' + i.route} className={'tab' + (route === i.route ? ' active' : '')}>
            <Icon name={i.icon} />
            <span>{t(i.label)}</span>
          </a>
        ))}
        <a href="#/capture" className="compose" aria-label={t('newNote')}>
          <Icon name="pencil" size={22} />
        </a>
      </nav>
    </div>
  );
}
