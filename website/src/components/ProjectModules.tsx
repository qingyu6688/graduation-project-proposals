import { useEffect, useState, type JSX } from 'react';
import { CircleNotch, CaretDown, CheckCircle } from '@phosphor-icons/react';
import type { Project, ProjectModule } from '../types/catalog';
import { loadModules } from '../api/modules';
import { restorePosition } from '../utils/navigation';
import { reloadAfterImportFailure } from '../utils/importRecovery';

function ModuleItem({ module, index, project }: { module: ProjectModule; index: number; project: Project }): JSX.Element {
  const code = `${String(project.id).padStart(3, '0')}-M${String(index + 1).padStart(2, '0')}`;
  return <details className="module-item" open={index === 0}>
    <summary><span className="module-number">{String(index + 1).padStart(2, '0')}</span><strong>{module.name}</strong>
      <span className={module.priority === '必做' ? 'required' : 'optional'}>{module.priority}</span><CaretDown size={17} /></summary>
    <div className="module-content"><p className="module-roles">使用角色：{module.roles}</p>
      <p><b>页面</b>{module.pages.join('、')}</p>
      <ul className="feature-list">{module.features.map((feature, featureIndex) => <li key={feature}><CheckCircle size={17} />
        <span>{feature}<small>{code}-F{String(featureIndex + 1).padStart(2, '0')}</small></span></li>)}</ul>
      <dl className="module-io"><div><dt>输入</dt><dd>{module.inputs}</dd></div><div><dt>输出</dt><dd>{module.outputs}</dd></div>
        <div><dt>验收</dt><dd>{module.acceptance}</dd></div>{module.implementation && <div><dt>实现</dt><dd>{module.implementation}</dd></div>}</dl>
    </div>
  </details>;
}

export function ProjectModules({ project }: { project: Project }): JSX.Element {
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
  return <div className="modules-list"><p className="detail-hint">{project.moduleCount} 个模块，{project.featureCount} 个功能点。展开模块查看页面、功能和验收条件。</p>
    {modules.map((module, index) => <ModuleItem key={module.name} module={module} index={index} project={project} />)}</div>;
}
