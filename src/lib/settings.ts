export type Theme = 'system' | 'light' | 'dark';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage can be unavailable; the app still works */
  }
}

export const loadLang = (): string | null => read('medix.lang');
export const saveLang = (lang: string): void => write('medix.lang', lang);

export function loadTheme(): Theme {
  const v = read('medix.theme');
  return v === 'light' || v === 'dark' ? v : 'system';
}
export const saveTheme = (theme: Theme): void => write('medix.theme', theme);

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
}
