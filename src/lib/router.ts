export type Route = 'home' | 'library' | 'inbox' | 'search' | 'capture' | 'settings';

const ROUTES: readonly string[] = ['home', 'library', 'inbox', 'search', 'capture', 'settings'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Only a plain #/name or #/name/<id> is used. Anything unknown goes home.
export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROUTES.includes(name) ? (name as Route) : 'home';
}

// #/capture/<uuid> opens that note. Anything that is not a uuid is ignored.
export function parseRouteId(hash: string): string | null {
  const parts = hash.replace(/^#\/?/, '').split('?')[0].split('/');
  return parts[1] && UUID.test(parts[1]) ? parts[1].toLowerCase() : null;
}
