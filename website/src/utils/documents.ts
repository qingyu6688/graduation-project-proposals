import GithubSlugger from 'github-slugger';
import data from '../data/documents.json';
import type { DocumentHeading, DocumentInfo, ResolvedLink } from '../types/document';
import { repository } from './catalog';

export const documents: DocumentInfo[] = data.documents;
export const documentVersion = data.version;
const byPath = new Map(documents.flatMap((item) => [item.path, ...item.aliases].map((path) => [path, item] as const)));

export function documentHeadings(markdown: string): DocumentHeading[] {
  const slugger = new GithubSlugger();
  let fence = '';
  return markdown.split('\n').flatMap((line): DocumentHeading[] => {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) { fence = fence ? '' : marker[1][0]; return []; }
    if (fence) return [];
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!match) return [];
    const title = match[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`_]/g, '');
    const id = slugger.slug(title);
    return match[1].length === 2 || match[1].length === 3 ? [{ id, title, depth: match[1].length }] : [];
  });
}

export function resolveDocumentLink(href: string, currentPath: string): ResolvedLink {
  if (href.startsWith('#')) return { kind: 'internal', href };
  if (href === repository || href === repository + '/') return { kind: 'internal', href: '?#catalog' };
  if (href.startsWith(repository + '/releases')) return { kind: 'internal', href: '?view=downloads' };
  if (href.startsWith(repository + '/issues')) return { kind: 'internal', href: '?view=feedback' };
  const prefix = repository + '/blob/main/';
  const relative = href.startsWith(prefix) ? '/' + href.slice(prefix.length) : href;
  let url: URL;
  try { url = new URL(relative, 'https://documents.local/' + currentPath); }
  catch { return { kind: 'reference', address: href }; }
  if (url.origin !== 'https://documents.local') return { kind: 'reference', address: href };
  let path: string;
  try { path = decodeURIComponent(url.pathname.slice(1)); }
  catch { return { kind: 'reference', address: href }; }
  const target = byPath.get(path);
  if (target?.id === 'library' && !url.hash) return { kind: 'internal', href: '?#catalog' };
  if (target) return { kind: 'internal', href: `?document=${target.id}${url.hash}` };
  return { kind: 'reference', address: path + url.hash };
}
