import { useEffect, useState } from 'react';
import type { Filters } from '../types/catalog';
import { defaults, readFilters, writeFilters } from '../utils/catalog';
import { FAVORITES_KEY } from '../utils/collections';
import { useProjectCollection } from './useCollections';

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
    const params = new URLSearchParams(window.location.search);
    for (const key of ['q', 'type', 'backend', 'frontend', 'difficulty', 'saved', 'sort', 'page', 'project']) params.delete(key);
    new URLSearchParams(writeFilters(next)).forEach((value, key) => params.set(key, value));
    const url = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
    setFilters(next);
  };
  return { filters,
    update: (patch): void => apply({ ...filters, page: 1, ...patch }),
    reset: (): void => apply({ ...defaults }),
  };
}

export function useFavorites(): { favorites: number[]; toggle: (id: number) => void; temporary: boolean; replace: (ids: readonly number[]) => void } {
  const collection = useProjectCollection(FAVORITES_KEY);
  return { favorites: collection.ids, toggle: collection.toggle, temporary: collection.temporary, replace: collection.replace };
}
