import { projects } from './catalog';
import type { PageRoute, ProjectSection } from '../types/route';
import type { Project } from '../types/catalog';

export function projectSectionHref(project: Project, section: ProjectSection): string {
  if (section === 'report') return project.reportUrl;
  if (section === 'functions') return project.functionsUrl;
  return `?project=${project.id}`;
}

export function readPageRoute(search: string): PageRoute {
  const params = new URLSearchParams(search.split('#')[0]);
  const document = params.get('document');
  if (document) return { kind: 'document', id: document };
  const view = params.get('view');
  if (view === 'favorites' || view === 'compare') return { kind: 'collection', view };
  if (view === 'downloads' || view === 'feedback') return { kind: 'resource', view };
  if (params.has('project')) {
    const id = Number(params.get('project'));
    return { kind: 'project', id: projects.some((project) => project.id === id) ? id : null };
  }
  return { kind: 'home' };
}
