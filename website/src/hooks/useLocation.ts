import { useSyncExternalStore } from 'react';

function subscribe(callback: () => void): () => void {
  window.addEventListener('popstate', callback);
  window.addEventListener('hashchange', callback);
  return (): void => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('hashchange', callback);
  };
}

export function useLocation(): string {
  return useSyncExternalStore(subscribe, () => window.location.search + window.location.hash);
}
