import { useLang } from '../lib/lang';

export function Placeholder() {
  const { t } = useLang();
  return <div className="card empty">{t('laterStep')}</div>;
}
