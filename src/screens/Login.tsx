import { useState, type FormEvent } from 'react';
import { useLang } from '../lib/lang';
import { supabase } from '../lib/supabase';

export function Login() {
  const { t, lang, setLang } = useLang();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFailed(false);
    const res = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (res.error) setFailed(true);
    setBusy(false);
  }

  return (
    <div className="center">
      <form className="card login" onSubmit={submit}>
        <h1>{t('appName')}</h1>
        <label>
          <span>{t('email')}</span>
          <input
            type="email"
            dir="ltr"
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          <span>{t('password')}</span>
          <input
            type="password"
            dir="ltr"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {failed && <p className="error" role="alert">{t('loginFailed')}</p>}
        <button className="primary-btn" type="submit" disabled={busy}>
          {busy ? t('signingIn') : t('signIn')}
        </button>
        <button type="button" className="link-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </form>
    </div>
  );
}
