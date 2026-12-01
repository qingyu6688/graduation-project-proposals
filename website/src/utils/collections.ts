import type { Project } from '../types/catalog';
import type { ComparisonRow, FavoriteFilters, ProjectSource } from '../types/collections';
import { defaults, filterProjects, normalizeProjectIds, PAGE_SIZE, projects, projectTypes, readFilters } from './catalog';
import { pageHref } from './navigation';

export const FAVORITES_KEY = 'graduation-project-favorites';
export const COMPARISON_KEY = 'graduation-project-comparison';
export const MAX_COMPARISON = 4;
export const favoriteDefaults: FavoriteFilters = { query: '', sort: 'recent', page: 1 };

export function toggleProjectId(ids: readonly number[], id: number, limit = projects.length): number[] {
  const selected = normalizeProjectIds(ids, limit);
  if (selected.includes(id)) return selected.filter((value) => value !== id);
  return normalizeProjectIds([...selected, id], limit);
}

export function readComparisonIds(search: string): number[] | null {
  const params = new URLSearchParams(search.split('#')[0]);
  if (!params.has('compare')) return null;
  return normalizeProjectIds((params.get('compare') ?? '').split(',').filter((id) => /^\d+$/.test(id)).map(Number), MAX_COMPARISON);
}

export function comparisonHref(ids: readonly number[]): string {
  const params = new URLSearchParams({ view: 'compare', compare: normalizeProjectIds(ids, MAX_COMPARISON).join(',') });
  return `?${params.toString()}`;
}

export function comparisonProjects(ids: readonly number[]): Project[] {
  return normalizeProjectIds(ids, MAX_COMPARISON).map((id) => projects.find((project) => project.id === id)!);
}

export function readFavoriteFilters(search: string): FavoriteFilters {
  const params = new URLSearchParams(search.split('#')[0]);
  const page = Number(params.get('fpage') ?? 1);
  const sort = params.get('fsort');
  return { query: (params.get('fq') ?? '').slice(0, 120),
    sort: sort === 'id' || sort === 'easy' || sort === 'hard' ? sort : 'recent',
    page: Number.isInteger(page) && page > 0 ? Math.min(page, Math.ceil(projects.length / PAGE_SIZE)) : 1 };
}

export function favoritesHref(filters: FavoriteFilters, search: string): string {
  const params = new URLSearchParams(pageHref('?view=favorites', search).slice(1));
  const fields = { fq: filters.query, fsort: filters.sort === 'recent' ? '' : filters.sort, fpage: filters.page > 1 ? String(filters.page) : '' };
  Object.entries(fields).forEach(([key, value]) => { if (value) params.set(key, value); else params.delete(key); });
  return `?${params.toString()}`;
}

export function favoriteProjects(filters: FavoriteFilters, ids: readonly number[]): Project[] {
  const selected = filterProjects({ ...defaults, saved: true, query: filters.query, sort: filters.sort === 'recent' ? 'id' : filters.sort }, [...ids]);
  const order = new Map(ids.map((id, index) => [id, index]));
  return filters.sort === 'recent' ? selected.sort((a, b) => order.get(b.id)! - order.get(a.id)!) : selected;
}

export function projectSourceHref(href: string, source?: ProjectSource, compared?: readonly number[]): string {
  if (!source) return href;
  const [query, hash] = href.split('#');
  const params = new URLSearchParams(query);
  params.set('from', source);
  if (source === 'compare' && compared) params.set('compare', normalizeProjectIds(compared, MAX_COMPARISON).join(','));
  return `?${params.toString()}${hash ? `#${hash}` : ''}`;
}

export function projectListTarget(search: string): { href: string; name: string; label: string } {
  const source = new URLSearchParams(search.split('#')[0]).get('from');
  if (source === 'favorites') return { href: '?view=favorites', name: '我的收藏', label: '返回收藏' };
  if (source === 'compare') return { href: '?view=compare', name: '项目对比', label: '返回对比' };
  return { href: '#catalog', name: '选题目录', label: '返回目录' };
}

export function projectSelection(search: string, favorites: readonly number[], compared: readonly number[]): Project[] {
  const source = new URLSearchParams(search.split('#')[0]).get('from');
  if (source === 'favorites') return favoriteProjects(readFavoriteFilters(search), favorites);
  if (source === 'compare') return comparisonProjects(compared);
  return filterProjects(readFilters(search.split('#')[0]), [...favorites]);
}

export function comparisonRows(selected: readonly Project[], onlyDifferent = false): ComparisonRow[] {
  const fields: Array<{ label: string; value: (project: Project) => string }> = [
    { label: '项目类型', value: (project) => projectTypes.find((type) => type.key === project.type)?.label ?? project.type },
    { label: '后端 / 核心技术', value: (project) => project.backendLabel },
    { label: '前端 / 界面技术', value: (project) => project.frontendLabel },
    { label: '预计难度', value: (project) => project.difficulty },
    { label: '核心开发周期', value: (project) => project.weeks },
    { label: '功能规模', value: (project) => `${project.moduleCount} 个模块 · ${project.featureCount} 个功能点` },
    { label: '要解决的问题', value: (project) => project.problem },
    { label: '使用角色', value: (project) => project.roles },
    { label: '完整模块目录', value: (project) => project.modules.join('\n') },
    { label: '值得做深的地方', value: (project) => project.focus },
    { label: '实现思路', value: (project) => project.approach },
    { label: '验证方式', value: (project) => project.evaluation },
    { label: '项目边界', value: (project) => project.scope },
  ];
  return fields.map(({ label, value }) => {
    const values = selected.map(value);
    return { label, values, different: new Set(values).size > 1 };
  }).filter((row) => !onlyDifferent || selected.length < 2 || row.different);
}
