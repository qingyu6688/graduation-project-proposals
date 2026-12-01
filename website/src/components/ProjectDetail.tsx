import { useEffect, useRef, useState, type JSX } from 'react';
import { X, BookOpenText, ListChecks, BookmarkSimple, LinkSimple, CircleNotch, CaretDown, CheckCircle } from '@phosphor-icons/react';
import type { Project, ProjectModule } from '../types/catalog';
import { loadModules } from '../api/modules';
import { ProjectIcon } from './ProjectIcon';
import { projectTypes } from '../utils/catalog';
import { SiteLink } from './SiteLink';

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

function ModuleList({ project }: { project: Project }): JSX.Element {
  const [modules, setModules] = useState<ProjectModule[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadModules(project.id).then((items) => {
      if (!cancelled) { setModules(items); setError(false); }
    }).catch(() => { if (!cancelled) setError(true); });
    return (): void => { cancelled = true; };
  }, [project.id, attempt]);
  if (error) return <div className="empty-state"><h3>功能资料暂时未能加载</h3><p>请检查网络后重试，也可以直接打开下方的完整功能清单。</p>
    <button className="button button-outline" onClick={(): void => { setError(false); setAttempt(attempt + 1); }}>重新加载</button></div>;
  if (!modules) return <div className="loading-state" role="status"><CircleNotch size={25} /> 正在加载完整功能…</div>;
  return <div className="modules-list"><p className="detail-hint">{project.moduleCount} 个模块，{project.featureCount} 个功能点。展开模块查看页面、功能和验收条件。</p>
    {modules.map((module, index) => <ModuleItem key={module.name} module={module} index={index} project={project} />)}</div>;
}

function Overview({ project }: { project: Project }): JSX.Element {
  return <div className="detail-overview">
    <div className="detail-summary"><h3>要解决什么问题</h3><p>{project.problem}</p></div>
    <dl className="project-specs"><div><dt>推荐后端 / 核心</dt><dd>{project.backendLabel}</dd></div>
      <div><dt>推荐前端 / 界面</dt><dd>{project.frontendLabel}</dd></div>
      <div><dt>预计难度</dt><dd>{project.difficulty}</dd></div><div><dt>核心开发周期</dt><dd>{project.weeks}</dd></div></dl>
    <div className="detail-block"><h3>谁会使用</h3><p>{project.roles}</p></div>
    <div className="detail-block"><h3>实现思路</h3><p>{project.approach}</p></div>
    <div className="detail-block"><h3>值得做深的地方</h3><p>{project.focus}</p></div>
    <div className="detail-block"><h3>怎样验证效果</h3><p>{project.evaluation}</p></div>
    <div className="scope-note"><strong>明确项目边界</strong><p>{project.scope}</p></div>
    <p className="detail-hint">以上是选题方案，具体技术候选与 14 周完整计划见开题报告。测试、论文与答辩时间需另行安排。</p>
  </div>;
}

interface Props { project: Project; saved: boolean; onSave: (id: number) => void; onClose: () => void }

export default function ProjectDetail({ project, saved, onSave, onClose }: Props): JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<'overview' | 'modules'>('overview');
  const [message, setMessage] = useState('');
  useEffect(() => {
    const element = dialog.current;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return (): void => {
      element?.close();
      document.body.style.overflow = previous;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);
  const copyLink = async (): Promise<void> => {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('项目链接已复制'); }
    catch { setMessage('复制未成功，请复制浏览器地址栏中的项目链接。'); }
  };
  return <dialog ref={dialog} className="project-dialog" aria-labelledby="detail-title" onCancel={(event): void => { event.preventDefault(); onClose(); }}
    onClick={(event): void => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner"><div className="dialog-top"><span>{projectTypes.find((item) => item.key === project.type)?.label} <span className="project-id">#{String(project.id).padStart(3, '0')}</span></span>
      <button className="icon-button" onClick={onClose} aria-label="关闭项目详情"><X size={23} /></button></div>
      <div className="detail-title-row"><span className="project-symbol"><ProjectIcon type={project.type} size={29} /></span><h2 id="detail-title">{project.title}</h2></div>
      <div className="detail-actions"><button className={saved ? 'text-action active' : 'text-action'} aria-pressed={saved} onClick={(): void => onSave(project.id)}>
        <BookmarkSimple size={18} weight={saved ? 'fill' : 'regular'} /> {saved ? '已收藏' : '收藏选题'}</button>
        <button className="text-action" onClick={(): void => { void copyLink(); }}><LinkSimple size={18} /> 复制链接</button><span role="status">{message}</span></div>
      <div className="detail-tabs" aria-label="项目详情内容"><button aria-pressed={tab === 'overview'} className={tab === 'overview' ? 'active' : ''} onClick={(): void => setTab('overview')}>项目介绍</button>
        <button aria-pressed={tab === 'modules'} className={tab === 'modules' ? 'active' : ''} onClick={(): void => setTab('modules')}>完整功能 <span>{project.moduleCount}</span></button></div>
      <div className="detail-body">{tab === 'overview' ? <Overview project={project} /> : <ModuleList project={project} />}</div>
      <footer className="dialog-footer"><SiteLink className="button button-primary" href={project.reportUrl}><BookOpenText size={18} /> 阅读开题报告</SiteLink>
        <SiteLink className="button button-outline" href={project.functionsUrl}><ListChecks size={19} /> 完整功能清单</SiteLink></footer>
    </div>
  </dialog>;
}
