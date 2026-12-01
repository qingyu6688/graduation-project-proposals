import { useCallback, useEffect, useState } from 'react';
import type { ProjectCollection } from '../types/collections';
import { normalizeProjectIds, parseFavorites, projects } from '../utils/catalog';
import { COMPARISON_KEY, MAX_COMPARISON, readComparisonIds, toggleProjectId } from '../utils/collections';
import { replaceLocation } from '../utils/navigation';

export function useProjectCollection(key: string, limit = projects.length, initial: number[] | null = null): ProjectCollection {
  const [state, setState] = useState(() => {
    try { return { ids: initial ?? parseFavorites(localStorage.getItem(key)).slice(0, limit), temporary: false }; }
    catch { return { ids: initial ?? [], temporary: true }; }
  });
  const replace = useCallback((value: readonly number[]): void => {
    const ids = normalizeProjectIds(value, limit);
    let temporary = false;
    try { localStorage.setItem(key, JSON.stringify(ids)); }
    catch { temporary = true; }
    setState({ ids, temporary });
  }, [key, limit]);
  return { ...state, replace, toggle: (id): void => replace(toggleProjectId(state.ids, id, limit)) };
}

export function useComparison(): ProjectCollection {
  const collection = useProjectCollection(COMPARISON_KEY, MAX_COMPARISON, readComparisonIds(window.location.search));
  const { replace } = collection;
  useEffect(() => {
    const sync = (): void => { const ids = readComparisonIds(window.location.search); if (ids !== null) replace(ids); };
    window.addEventListener('popstate', sync);
    return (): void => window.removeEventListener('popstate', sync);
  }, [replace]);
  const update = (ids: readonly number[]): void => {
    const selected = normalizeProjectIds(ids, MAX_COMPARISON);
    replace(selected);
    const params = new URLSearchParams(window.location.search);
    if (params.has('compare') || params.get('view') === 'compare') {
      params.set('compare', selected.join(','));
      replaceLocation(`?${params.toString()}${window.location.hash}`);
    }
  };
  return { ...collection, replace: update, toggle: (id): void => update(toggleProjectId(collection.ids, id, MAX_COMPARISON)) };
}
