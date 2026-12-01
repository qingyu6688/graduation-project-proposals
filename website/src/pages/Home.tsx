import { lazy, Suspense, useEffect, type JSX } from 'react';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Catalog } from '../components/Catalog';
import { Footer, Information } from '../components/Information';
import { useCatalog, useFavorites } from '../hooks/useCatalog';
import { projects } from '../utils/catalog';
import { useLocation } from '../hooks/useLocation';
import { restorePosition } from '../utils/navigation';

const ProjectDetail = lazy(() => import('../components/ProjectDetail'));
const DocumentReader = lazy(() => import('./DocumentReader'));
const ResourcePages = lazy(() => import('./ResourcePages'));

export function Home(): JSX.Element {
  const catalog = useCatalog();
  const saved = useFavorites();
  const location = useLocation();
  const params = new URLSearchParams(location.split('#')[0]);
  const documentId = params.get('document');
  const view = params.get('view');
  const hash = location.split('#')[1] ?? '';
  const reading = !!documentId || view === 'downloads' || view === 'feedback';
  const selected = projects.find((item) => item.id === catalog.filters.project);
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    if (!reading) document.title = '毕设选题库 · 100个软件工程毕业设计方向';
    const frame = requestAnimationFrame(restorePosition);
    return (): void => cancelAnimationFrame(frame);
  }, [documentId, view, hash, reading]);
  return <><Header /><Suspense fallback={<main className="reader-page shell loading-state" role="status">正在打开资料…</main>}>
    {documentId ? <DocumentReader key={documentId} id={documentId} /> : reading ? <ResourcePages key={view} view={view ?? ''} /> : <main id="top"><Hero onOpen={catalog.open} />
    <Catalog filters={catalog.filters} update={catalog.update} reset={catalog.reset}
      favorites={saved.favorites} onSave={saved.toggle} onOpen={catalog.open} temporary={saved.temporary} />
    <Information /></main>}</Suspense><Footer />
    {!reading && selected && <Suspense fallback={<div className="page-notice" role="status">正在打开项目详情…</div>}>
      <ProjectDetail key={selected.id} project={selected} saved={saved.favorites.includes(selected.id)} onSave={saved.toggle} onClose={catalog.close} />
    </Suspense>}
  </>;
}
