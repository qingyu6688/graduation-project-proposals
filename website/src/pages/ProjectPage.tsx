import { useEffect, useRef, useState, type JSX } from 'react';
import { BookmarkSimple, CaretDown, LinkSimple, List, SquaresFour } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import type { ProjectCollection } from '../types/collections';
import { ProjectNavigation } from '../components/ProjectNavigation';
import { ProjectModules } from '../components/ProjectModules';
import { ReaderContents } from '../components/ReaderContents';
import { SiteLink } from '../components/SiteLink';
import { CompareButton } from '../components/CompareButton';
import { projects, projectTypes } from '../utils/catalog';
import { restorePosition } from '../utils/navigation';
import { projectListTarget } from '../utils/collections';

const sections = [
  ['project-problem', '要解决什么问题'], ['project-stack', '技术与工作量'],
  ['project-roles', '谁会使用'], ['project-approach', '实现思路'],
  ['project-focus', '值得做深的地方'], ['project-evaluation', '怎样验证效果'],
  ['project-scope', '项目边界'], ['project-modules', '全部功能模块'],
];

function Contents(): JSX.Element {
  return <ReaderContents headings={sections.map(([id, title]) => ({ id, title, depth: 2 }))} label="项目介绍章节" />;
}

function ProjectOverview({ project }: { project: Project }): JSX.Element {
  const content = [project.roles, project.approach, project.focus, project.evaluation];
  return <article className="document-paper project-overview" aria-label="项目介绍全文">
    <section id="project-problem"><h2>要解决什么问题</h2><p>{project.problem}</p></section>
    <section id="project-stack"><h2>技术与工作量</h2>
      <dl className="project-specs"><div><dt>推荐后端 / 核心</dt><dd>{project.backendLabel}</dd></div>
        <div><dt>推荐前端 / 界面</dt><dd>{project.frontendLabel}</dd></div>
        <div><dt>预计难度</dt><dd>{project.difficulty}</dd></div><div><dt>核心开发周期</dt><dd>{project.weeks}</dd></div></dl>
      <p className="detail-hint">周期为单人完成核心功能的估算。具体技术候选和14周完整计划见开题报告，另留测试、论文与答辩时间。</p>
    </section>
    {sections.slice(2, 6).map(([id, title], index) => <section key={id} id={id}><h2>{title}</h2><p>{content[index]}</p></section>)}
    <section id="project-scope"><h2>项目边界</h2><div className="scope-note"><p>{project.scope}</p></div></section>
    <section id="project-modules"><h2>全部功能模块</h2><ProjectModules key={project.id} project={project} /></section>
  </article>;
}

interface Props { id: number | null; saved: boolean; onSave: (id: number) => void; temporary: boolean; selection: Project[]; comparison: ProjectCollection }

export default function ProjectPage({ id, saved, onSave, temporary, selection, comparison }: Props): JSX.Element {
  const project = projects.find((item) => item.id === id);
  const list = projectListTarget(window.location.search);
  const [message, setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${project ? project.title + ' · 项目介绍' : '未找到选题'} · 毕设选题库`;
    heading.current?.focus({ preventScroll: true });
    restorePosition();
  }, [project]);
  const copyLink = async (): Promise<void> => {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('项目链接已复制'); }
    catch { setMessage('复制未成功，请复制浏览器地址栏中的项目链接。'); }
  };
  if (!project) return <main className="reader-page shell empty-state"><h1 ref={heading} tabIndex={-1}>没有找到这个选题</h1>
    <p>项目编号可能有误，请从选题列表重新选择。</p><SiteLink className="button button-primary" href={list.href}>{list.label}</SiteLink></main>;
  return <main id="top" className="reader-page shell project-page">
    <div className="reader-breadcrumb"><SiteLink href={list.href}>{list.name}</SiteLink><span>/</span><span>项目介绍</span><span className="project-id">#{String(project.id).padStart(3, '0')}</span></div>
    <header className="reader-heading"><span className="reader-eyebrow"><SquaresFour size={19} />{projectTypes.find((type) => type.key === project.type)?.label} · {project.category}</span>
      <h1 ref={heading} tabIndex={-1}>{project.title}</h1><p>{project.backend} · {project.frontend} · {project.difficulty} · 核心开发 {project.weeks}</p>
      <div className="reader-actions"><button className={`button button-outline ${saved ? 'is-saved' : ''}`} aria-pressed={saved} onClick={(): void => onSave(project.id)}>
        <BookmarkSimple size={19} weight={saved ? 'fill' : 'regular'} />{saved ? '已收藏选题' : '收藏选题'}</button>
        <CompareButton project={project} comparison={comparison} />
        <button className="button button-quiet" onClick={(): void => { void copyLink(); }}><LinkSimple size={19} />复制项目链接</button><span role="status">{message}</span></div>
      {temporary && <p className="storage-notice" role="status">当前浏览器未开放本地存储，收藏仅在本页保留。</p>}
      {comparison.temporary && <p className="storage-notice" role="status">当前浏览器无法保存对比选择，本次选择仅在当前页面保留。</p>}
    </header>
    <ProjectNavigation project={project} current="overview" selection={selection} />
    <div className="reader-layout"><aside className="reader-sidebar"><p><List size={19} /> 项目概览</p><Contents /><SiteLink className="reader-back" href={list.href}>{list.label}</SiteLink></aside>
      <div className="reader-content"><details className="reader-mobile-contents"><summary>项目概览<CaretDown size={18} /></summary><Contents /></details>
        <ProjectOverview project={project} /><div className="reader-end"><span>继续按当前筛选结果查看其他项目。</span></div>
        <ProjectNavigation project={project} current="overview" selection={selection} placement="bottom" />
      </div>
    </div>
  </main>;
}
