import type { ComparisonBatchPlan, FavoriteRemoval } from '../types/collections';
import { normalizeProjectIds } from './catalog';
import { MAX_COMPARISON } from './collections';

export function selectedFavorites(ids: readonly number[], matchingIds: readonly number[]): number[] {
  const matching = new Set(matchingIds);
  return normalizeProjectIds(ids).filter((id) => matching.has(id));
}

export function selectFavoritePage(ids: readonly number[], pageIds: readonly number[], checked: boolean): number[] {
  const page = new Set(normalizeProjectIds(pageIds));
  return checked ? normalizeProjectIds([...ids, ...page]) : normalizeProjectIds(ids).filter((id) => !page.has(id));
}

export function planComparisonBatch(currentIds: readonly number[], selectedIds: readonly number[]): ComparisonBatchPlan {
  const current = normalizeProjectIds(currentIds, MAX_COMPARISON);
  const newIds = normalizeProjectIds(selectedIds).filter((id) => !current.includes(id));
  const overflow = Math.max(0, current.length + newIds.length - MAX_COMPARISON);
  return { ids: overflow ? current : [...current, ...newIds], newIds, overflow };
}

export function createFavoriteRemoval(favorites: readonly number[], selectedIds: readonly number[]): FavoriteRemoval {
  const previous = normalizeProjectIds(favorites);
  const selected = new Set(selectedIds);
  return { previous, removed: previous.filter((id) => selected.has(id)) };
}

export function restoreFavoriteRemoval(favorites: readonly number[], removal: FavoriteRemoval): number[] {
  const previous = normalizeProjectIds(removal.previous);
  const current = normalizeProjectIds(favorites);
  const restored = new Set([...current, ...removal.removed.filter((id) => previous.includes(id))]);
  return [...previous.filter((id) => restored.has(id)), ...current.filter((id) => !previous.includes(id))];
}
