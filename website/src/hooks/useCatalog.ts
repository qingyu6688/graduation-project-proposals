import { useEffect, useState } from 'react';
import type { Filters } from '../types/catalog';
import { defaults, parseFavorites, readFilters, writeFilters } from '../utils/catalog';

export function useCatalog(): {
  filters: Filters; update: (patch: Partial<Filters>) => void;
  reset: () => void;
} {
  const [filters, setFilters] = useState(() => readFilters(window.location.search));
  useEffect(() => {
    const handlePop = (): void => setFilters(readFilters(window.location.search));
    window.addEventListener('popstate', handlePop);
    return (): void => window.removeEventListener('popstate', handlePop);
  }, []);
  const apply = (next: Filters): void => {
    const url = `${window.location.pathname}${writeFilters(next)}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
    setFilters(next);
  };
  return { filters,
    update: (patch): void => apply({ ...filters, page: 1, ...patch }),
    reset: (): void => apply({ ...defaults }),
  };
}

const FAVORITES_KEY = 'graduation-project-favorites';
export function useFavorites(): { favorites: number[]; toggle: (id: number) => void; temporary: boolean } {
  const [temporary, setTemporary] = useState(false);
  const [favorites, setFavorites] = useState<number[]>(() => {
    try { return parseFavorites(localStorage.getItem(FAVORITES_KEY)); }
    catch { return []; }
  });
  const toggle = (id: number): void => {
    const next = favorites.includes(id) ? favorites.filter((value) => value !== id) : [...favorites, id];
    setFavorites(next);
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); }
    catch { setTemporary(true); }
  };
  return { favorites, toggle, temporary };
}
