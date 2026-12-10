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

import { parseRouteId } from './router';

describe('parseRouteId', () => {
  const id = '3f2b8c1e-5a4d-4b9e-8f10-0123456789ab';
  it('reads a uuid after the route name', () => {
    expect(parseRouteId(`#/capture/${id}`)).toBe(id);
    expect(parseRouteId(`#/capture/${id.toUpperCase()}`)).toBe(id);
  });
  it('ignores missing or invalid ids', () => {
    expect(parseRouteId('#/capture')).toBeNull();
    expect(parseRouteId('#/capture/not-an-id')).toBeNull();
    expect(parseRouteId('')).toBeNull();
  });
});
