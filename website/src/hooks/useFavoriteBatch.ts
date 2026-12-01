import { useState } from 'react';
import type { FavoriteBatchControls, ProjectCollection } from '../types/collections';
import { toggleProjectId } from '../utils/collections';
import { createFavoriteRemoval, planComparisonBatch, restoreFavoriteRemoval, selectedFavorites, selectFavoritePage } from '../utils/favoriteBatch';

interface Options {
  favorites: number[]; matchingIds: number[]; query: string;
  comparison: ProjectCollection; onReplace: (ids: readonly number[]) => void;
}

export function useFavoriteBatch({ favorites, matchingIds, query, comparison, onReplace }: Options): FavoriteBatchControls {
  const [selection, setSelection] = useState({ query, ids: [] as number[] });
  const [undo, setUndo] = useState<FavoriteBatchControls['undo']>(null);
  const [message, setMessage] = useState('');
  const selectedIds = selectedFavorites(selection.query === query ? selection.ids : [], matchingIds);
  const plan = planComparisonBatch(comparison.ids, selectedIds);
  const select = (ids: readonly number[]): void => { setSelection({ query, ids: selectedFavorites(ids, matchingIds) }); setMessage(''); };
  const remove = (ids: readonly number[], mode: 'all' | 'selected'): void => {
    const removal = createFavoriteRemoval(favorites, ids);
    if (!removal.removed.length) return;
    onReplace(removal.previous.filter((id) => !removal.removed.includes(id)));
    setUndo({ ...removal, mode });
    select([]);
  };
  const restore = (): void => {
    if (!undo) return;
    onReplace(restoreFavoriteRemoval(favorites, undo));
    setUndo(null);
    select([]);
  };
  const addComparison = (): void => {
    if (plan.overflow || !plan.newIds.length) return;
    comparison.replace(plan.ids);
    setMessage(`已将${plan.newIds.length}个项目加入对比，可点击“查看对比”继续查看。`);
  };
  return { selectedIds, plan, message, undo, restore, addComparison,
    toggle: (id): void => select(toggleProjectId(selectedIds, id)),
    selectPage: (ids, checked): void => select(selectFavoritePage(selectedIds, ids, checked)),
    clearSelection: (): void => select([]),
    removeSelected: (): void => remove(selectedIds, 'selected'),
    clearFavorites: (): void => remove(favorites, 'all'),
  };
}
