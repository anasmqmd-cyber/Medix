import { describe, expect, it } from 'vitest';
import { parseRoute } from './router';

describe('parseRoute', () => {
  it('parses known routes', () => {
    expect(parseRoute('#/library')).toBe('library');
    expect(parseRoute('#/capture')).toBe('capture');
    expect(parseRoute('#settings')).toBe('settings');
  });
  it('falls back to home', () => {
    expect(parseRoute('')).toBe('home');
    expect(parseRoute('#/nope')).toBe('home');
    expect(parseRoute('#/')).toBe('home');
  });
  it('ignores extra path or query parts', () => {
    expect(parseRoute('#/search?q=sob')).toBe('search');
    expect(parseRoute('#/inbox/123')).toBe('inbox');
  });
});
