import { useEffect, useState, type JSX } from 'react';
import { CircleNotch } from '@phosphor-icons/react';
import type { Project, ProjectModule } from '../types/catalog';
import { loadModules } from '../api/modules';
import { restorePosition } from '../utils/navigation';
import { reloadAfterImportFailure } from '../utils/importRecovery';
import { ModuleWorkspace } from './ModuleWorkspace';

export function ProjectModules({ project, documentMode = false }: { project: Project; documentMode?: boolean }): JSX.Element {
  const [modules, setModules] = useState<ProjectModule[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadModules(project.id).then((items) => {
      if (!cancelled) { setModules(items); setError(false); }
    }).catch((cause: unknown) => {
      if (!cancelled && !reloadAfterImportFailure(cause)) setError(true);
    });
    return (): void => { cancelled = true; };
  }, [project.id]);
  useEffect(() => {
    if (!modules || !window.location.hash.startsWith('#project-')) return;
    const frame = requestAnimationFrame(restorePosition);
    return (): void => cancelAnimationFrame(frame);
  }, [modules]);
  if (error) return <div className="empty-state"><h3>功能资料暂时未能加载</h3><p>请检查网络后重试，也可以切换到完整功能清单。</p>
    <button className="button button-outline" onClick={(): void => window.location.reload()}>重新加载</button></div>;
  if (!modules) return <div className="loading-state" role="status"><CircleNotch size={25} /> 正在加载完整功能…</div>;
  return <ModuleWorkspace key={project.id} project={project} modules={modules} documentMode={documentMode} />;
}
