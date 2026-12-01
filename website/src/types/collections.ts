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
