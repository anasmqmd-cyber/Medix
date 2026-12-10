import { useEffect, useState } from 'react';
import { parseRoute, parseRouteId, type Route } from './router';

export function useRoute(): { route: Route; id: string | null } {
  const read = () => ({ route: parseRoute(window.location.hash), id: parseRouteId(window.location.hash) });
  const [state, setState] = useState(read);
  useEffect(() => {
    const onChange = () => setState(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return state;
}
