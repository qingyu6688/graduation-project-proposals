import data from '../data/catalog.json';
import type { Filters, Project, ProjectNeighbors, ProjectType } from '../types/catalog';

export const projects: Project[] = data.topics;
export const projectTypes: ProjectType[] = data.types;
export const repository = data.repository;
export const stats = { projects: projects.length, types: projectTypes.length,
  modules: data.moduleCount, features: data.featureCount };
export const PAGE_SIZE = 12;
export const backends = [...new Set(projects.map((project) => project.backend))];
export const frontends = [...new Set(projects.map((project) => project.frontend))];
export const difficulties = ['基础', '进阶', '挑战'];
export const defaults: Filters = { query: '', type: '', backend: '', frontend: '', difficulty: '',
  saved: false, sort: 'id', page: 1, project: null };

export function filterProjects(filters: Filters, favorites: number[]): Project[] {
  const words = filters.query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const selected = projects.filter((project) => {
    const content = [String(project.id).padStart(3, '0'), project.title, project.problem,
      project.category, project.backendLabel, project.frontendLabel, ...project.modules].join(' ').toLocaleLowerCase();
    return (!filters.type || project.type === filters.type)
      && (!filters.backend || project.backend === filters.backend)
      && (!filters.frontend || project.frontend === filters.frontend)
      && (!filters.difficulty || project.difficulty === filters.difficulty)
      && (!filters.saved || favorites.includes(project.id))
      && words.every((word) => content.includes(word));
  });
  return selected.sort((a, b) => {
    if (filters.sort === 'easy') return a.level - b.level || a.id - b.id;
    if (filters.sort === 'hard') return b.level - a.level || a.id - b.id;
    return a.id - b.id;
  });
}

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const valid = (key: string, values: string[]): string => {
    const value = params.get(key) ?? '';
    return values.includes(value) ? value : '';
  };
  const id = Number(params.get('project'));
  const page = Number(params.get('page') ?? 1);
  return { ...defaults, query: (params.get('q') ?? '').slice(0, 120),
    type: valid('type', projectTypes.map((item) => item.key)), backend: valid('backend', backends),
    frontend: valid('frontend', frontends), difficulty: valid('difficulty', difficulties),
    saved: params.get('saved') === '1', sort: valid('sort', ['id', 'easy', 'hard']) as Filters['sort'] || 'id',
    page: Number.isInteger(page) && page > 0 ? Math.min(page, Math.ceil(projects.length / PAGE_SIZE)) : 1,
    project: projects.some((item) => item.id === id) ? id : null };
}

export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  const fields = { q: filters.query, type: filters.type, backend: filters.backend,
    frontend: filters.frontend, difficulty: filters.difficulty,
    saved: filters.saved ? '1' : '', sort: filters.sort === 'id' ? '' : filters.sort,
    page: filters.page > 1 ? String(filters.page) : '', project: filters.project ? String(filters.project) : '' };
  Object.entries(fields).forEach(([key, value]) => { if (value) params.set(key, value); });
  return params.size ? `?${params.toString()}` : '';
}

export function pageProjects(selected: Project[], page: number): { items: Project[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(selected.length / PAGE_SIZE));
  const current = Math.max(1, Math.min(page, pages));
  return { items: selected.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), page: current, pages };
}

export function getProjectNeighbors(id: number, selected: readonly Project[]): ProjectNeighbors {
  const index = selected.findIndex((project) => project.id === id);
  return {
    position: index + 1,
    total: selected.length,
    previous: index > 0 ? selected[index - 1] : null,
    next: index >= 0 && index < selected.length - 1 ? selected[index + 1] : null,
  };
}

export function normalizeProjectIds(value: unknown, limit = projects.length): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is number => typeof id === 'number'
    && Number.isInteger(id) && projects.some((project) => project.id === id)))].slice(0, limit);
}

export function parseFavorites(value: string | null): number[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]');
    return normalizeProjectIds(parsed);
  } catch {
    return [];
  }
}
