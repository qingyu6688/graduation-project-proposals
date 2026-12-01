import type { ModuleDesign } from './modules';

export interface Project {
  id: number;
  title: string;
  type: string;
  level: number;
  difficulty: string;
  weeks: string;
  backend: string;
  frontend: string;
  backendLabel: string;
  frontendLabel: string;
  problem: string;
  roles: string;
  focus: string;
  approach: string;
  scope: string;
  evaluation: string;
  category: string;
  modules: string[];
  moduleCount: number;
  featureCount: number;
  recommended: boolean;
  reportUrl: string;
  functionsUrl: string;
}

export interface ProjectType {
  key: string;
  label: string;
  description: string;
  count: number;
}

export interface ProjectNeighbors {
  position: number;
  total: number;
  previous: Project | null;
  next: Project | null;
}

export interface ProjectModule {
  name: string;
  roles: string;
  pages: string[];
  features: string[];
  inputs: string;
  outputs: string;
  acceptance: string;
  priority: string;
  kind: string;
  implementation?: string;
  design: ModuleDesign;
}

export interface Filters {
  query: string;
  type: string;
  backend: string;
  frontend: string;
  difficulty: string;
  saved: boolean;
  sort: 'id' | 'easy' | 'hard';
  page: number;
  project: number | null;
}

export type Theme = 'light' | 'dark' | 'system';
