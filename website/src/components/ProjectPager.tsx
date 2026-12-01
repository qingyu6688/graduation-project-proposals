import type { JSX } from 'react';
import type { Project } from '../types/catalog';
import type { ProjectSection } from '../types/route';
import { getProjectNeighbors } from '../utils/catalog';
import { projectSectionHref } from '../utils/routes';
import { projectListTarget } from '../utils/collections';
import { SiteLink } from './SiteLink';

interface StepProps {
  project: Project | null;
  section: ProjectSection;
  direction: 'previous' | 'next';
  unavailable: string;
}

function ProjectStep({ project, section, direction, unavailable }: StepProps): JSX.Element {
  const label = direction === 'previous' ? '上一个项目' : '下一个项目';
  const className = `project-step project-step-${direction}`;
  if (!project) return <button className={className} disabled aria-label={label}>
    <span className="project-step-label">{label}</span><span className="project-step-title">{unavailable}</span>
  </button>;
  return <SiteLink className={className} href={projectSectionHref(project, section)} aria-label={`${label}：${project.title}`} title={project.title}>
    <span className="project-step-label">{label}<span>#{String(project.id).padStart(3, '0')}</span></span>
    <span className="project-step-title">{project.title}</span>
  </SiteLink>;
}

interface PagerProps { project: Project; section: ProjectSection; selection: Project[]; placement?: 'top' | 'bottom' }

export function ProjectPager({ project, section, selection, placement = 'top' }: PagerProps): JSX.Element {
  const neighbors = getProjectNeighbors(project.id, selection);
  const list = projectListTarget(window.location.search);
  const outside = neighbors.position === 0;
  const status = neighbors.total === 0 ? '当前筛选暂无项目' : outside ? '当前项目不在筛选结果中' : `当前结果 ${neighbors.position} / ${neighbors.total}`;
  return <nav className={`project-pager${placement === 'bottom' ? ' project-pager-bottom' : ''}`} aria-label={placement === 'bottom' ? '底部项目导航' : '按筛选结果切换项目'}>
    <ProjectStep project={neighbors.previous} section={section} direction="previous" unavailable={outside ? '暂无可切换项目' : '已是第一个项目'} />
    <div className="project-position"><span role={placement === 'top' ? 'status' : undefined}>{status}</span><SiteLink href={list.href}>{list.label}</SiteLink></div>
    <ProjectStep project={neighbors.next} section={section} direction="next" unavailable={outside ? '暂无可切换项目' : '已是最后一个项目'} />
  </nav>;
}
