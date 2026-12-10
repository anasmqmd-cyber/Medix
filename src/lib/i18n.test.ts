import { describe, expect, it } from 'vitest';
import { detectLang, dictionaries, dirOf, format } from './i18n';

describe('i18n', () => {
  it('has the same keys and no empty text in both languages', () => {
    const en = Object.keys(dictionaries.en).sort();
    const ar = Object.keys(dictionaries.ar).sort();
    expect(ar).toEqual(en);
    for (const lang of ['en', 'ar'] as const) {
      for (const v of Object.values(dictionaries[lang])) expect(v.trim().length).toBeGreaterThan(0);
    }
  });
  it('uses rtl for Arabic only', () => {
    expect(dirOf('ar')).toBe('rtl');
    expect(dirOf('en')).toBe('ltr');
  });
  it('detects language', () => {
    expect(detectLang('ar', 'en-US')).toBe('ar');
    expect(detectLang(null, 'ar-EG')).toBe('ar');
    expect(detectLang('xx', 'en-GB')).toBe('en');
    expect(detectLang(null, undefined)).toBe('en');
  });
  it('fills placeholders', () => {
    expect(format('Topics: {n}', { n: 3 })).toBe('Topics: 3');
    expect(format('Topics: {n}')).toBe('Topics: {n}');
    expect(format('{a} {b}', { a: 'x' })).toBe('x {b}');
  });
});
