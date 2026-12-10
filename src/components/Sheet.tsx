import type { ReactNode } from 'react';
import { useLang } from '../lib/lang';
import { useKeyboardInset } from '../lib/useKeyboardInset';

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useLang();
  const inset = useKeyboardInset();
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" style={{ bottom: inset }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="row">
          <h2 className="sheet-title">{title}</h2>
          <button type="button" className="link-btn" onClick={onClose}>{t('close')}</button>
        </div>
        {children}
      </div>
    </div>
  );
}
