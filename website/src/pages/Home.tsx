import { lazy, Suspense, useEffect, type JSX } from 'react';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Catalog } from '../components/Catalog';
import { Footer, Information } from '../components/Information';
import { useCatalog, useFavorites } from '../hooks/useCatalog';
import { useLocation } from '../hooks/useLocation';
import { restorePosition } from '../utils/navigation';
import { readPageRoute } from '../utils/routes';
import { filterProjects } from '../utils/catalog';

const ProjectPage = lazy(() => import('./ProjectPage'));
const DocumentReader = lazy(() => import('./DocumentReader'));
const ResourcePages = lazy(() => import('./ResourcePages'));

export function Home(): JSX.Element {
  const catalog = useCatalog();
  const saved = useFavorites();
  const location = useLocation();
  const route = readPageRoute(location);
  const selection = filterProjects(catalog.filters, saved.favorites);
  const pageKey = route.kind === 'home' ? 'home' : route.kind === 'resource' ? route.view : `${route.kind}:${route.id}`;
  const hash = location.split('#')[1] ?? '';
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    if (pageKey === 'home') document.title = '毕设选题库 · 100个软件工程毕业设计方向';
    const frame = requestAnimationFrame(restorePosition);
    return (): void => cancelAnimationFrame(frame);
  }, [pageKey, hash]);
  let content: JSX.Element;
  if (route.kind === 'document') content = <DocumentReader key={route.id} id={route.id} selection={selection} />;
  else if (route.kind === 'resource') content = <ResourcePages key={route.view} view={route.view} />;
  else if (route.kind === 'project') content = <ProjectPage key={route.id ?? 'missing'} id={route.id}
    saved={saved.favorites.includes(route.id ?? -1)} onSave={saved.toggle} temporary={saved.temporary} selection={selection} />;
  else content = <main id="top"><Hero /><Catalog filters={catalog.filters} update={catalog.update} reset={catalog.reset}
    favorites={saved.favorites} onSave={saved.toggle} temporary={saved.temporary} /><Information /></main>;
  return <><Header /><Suspense fallback={<main className="reader-page shell loading-state" role="status">正在打开资料…</main>}>
    {content}</Suspense><Footer />
  </>;
}
