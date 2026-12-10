export type Route = 'home' | 'library' | 'inbox' | 'search' | 'capture' | 'settings';

const ROUTES: readonly string[] = ['home', 'library', 'inbox', 'search', 'capture', 'settings'];

// Only a plain #/name is used. Anything unknown goes home.
export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROUTES.includes(name) ? (name as Route) : 'home';
}
