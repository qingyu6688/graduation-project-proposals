import { lazy, Suspense, type JSX } from 'react';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Catalog } from '../components/Catalog';
import { Footer, Information } from '../components/Information';
import { useCatalog, useFavorites } from '../hooks/useCatalog';
import { projects } from '../utils/catalog';

const ProjectDetail = lazy(() => import('../components/ProjectDetail'));

export function Home(): JSX.Element {
  const catalog = useCatalog();
  const saved = useFavorites();
  const selected = projects.find((item) => item.id === catalog.filters.project);
  return <><Header /><main id="top"><Hero onOpen={catalog.open} />
    <Catalog filters={catalog.filters} update={catalog.update} reset={catalog.reset}
      favorites={saved.favorites} onSave={saved.toggle} onOpen={catalog.open} temporary={saved.temporary} />
    <Information /></main><Footer />
    {selected && <Suspense fallback={<div className="page-notice" role="status">正在打开项目详情…</div>}>
      <ProjectDetail key={selected.id} project={selected} saved={saved.favorites.includes(selected.id)} onSave={saved.toggle} onClose={catalog.close} />
    </Suspense>}
  </>;
}
