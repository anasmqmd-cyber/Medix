import { describe, expect, it } from 'vitest';
import { SPECIALTIES, deterministicUuid } from './seed';

describe('deterministicUuid', () => {
  it('is stable and uuid-shaped', async () => {
    const a = await deterministicUuid('u|specialty|Cardiology');
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(await deterministicUuid('u|specialty|Cardiology')).toBe(a);
  });
  it('differs by input', async () => {
    expect(await deterministicUuid('u1|x')).not.toBe(await deterministicUuid('u2|x'));
  });
  it('has unique names in both languages', () => {
    expect(new Set(SPECIALTIES.map((s) => s[0])).size).toBe(SPECIALTIES.length);
    for (const [en, ar] of SPECIALTIES) {
      expect(en.length).toBeGreaterThan(0);
      expect(ar.length).toBeGreaterThan(0);
    }
  });
});
