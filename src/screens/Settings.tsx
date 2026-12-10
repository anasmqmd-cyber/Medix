import { useCallback, useEffect, useState } from 'react';
import { useLang } from '../lib/lang';
import { checkConnection, type CheckResult } from '../lib/health';
import { applyTheme, loadTheme, saveTheme, type Theme } from '../lib/settings';
import { supabase } from '../lib/supabase';

type Check = { state: 'idle' } | { state: 'checking' } | { state: 'done'; result: CheckResult };

export function Settings({ email }: { email: string }) {
  const { t, lang, setLang } = useLang();
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [check, setCheck] = useState<Check>({ state: 'idle' });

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

  function pickTheme(next: Theme) {
    saveTheme(next);
    applyTheme(next);
    setTheme(next);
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
