export interface ProjectCollection {
  ids: number[];
  temporary: boolean;
  replace: (ids: readonly number[]) => void;
  toggle: (id: number) => void;
}

export interface FavoriteFilters {
  query: string;
  sort: 'recent' | 'id' | 'easy' | 'hard';
  page: number;
}

export type ProjectSource = 'favorites' | 'compare';

export interface ComparisonRow {
  label: string;
  values: string[];
  different: boolean;
}

export interface ComparisonBatchPlan {
  ids: number[];
  newIds: number[];
  overflow: number;
}

export interface FavoriteRemoval {
  previous: number[];
  removed: number[];
}

export interface FavoriteBatchControls {
  selectedIds: number[];
  plan: ComparisonBatchPlan;
  message: string;
  undo: (FavoriteRemoval & { mode: 'all' | 'selected' }) | null;
  toggle: (id: number) => void;
  selectPage: (ids: readonly number[], checked: boolean) => void;
  clearSelection: () => void;
  removeSelected: () => void;
  clearFavorites: () => void;
  restore: () => void;
  addComparison: () => void;
}
