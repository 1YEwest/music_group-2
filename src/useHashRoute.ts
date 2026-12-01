import { useEffect, useState } from 'react';

export type Route = 'home' | 'login' | 'register' | 'profile';

const ROUTES: Route[] = ['home', 'login', 'register', 'profile'];

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').split('?')[0];
  return (ROUTES as string[]).includes(clean) ? (clean as Route) : 'home';
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function navigate(route: Route): void {
  if (window.location.hash !== `#/${route}`) {
    window.location.hash = `#/${route}`;
  }
}
