import type { JSX } from 'react';
import { BookmarkSimple, BookOpenText, ListChecks, Clock, Stack } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import type { ProjectCollection, ProjectSource } from '../types/collections';
import { ProjectIcon } from './ProjectIcon';
import { projectTypes } from '../utils/catalog';
import { SiteLink } from './SiteLink';
import { CompareButton } from './CompareButton';
import { projectSourceHref } from '../utils/collections';

interface Props {
  project: Project; saved: boolean; onSave: (id: number) => void; comparison: ProjectCollection; source?: ProjectSource;
  selection?: { checked: boolean; onToggle: (id: number) => void };
}

export function ProjectCard({ project, saved, onSave, comparison, source, selection }: Props): JSX.Element {
  const typeLabel = projectTypes.find((type) => type.key === project.type)?.label;
  return <article className={`project-card${selection?.checked ? ' is-selected' : ''}`}>
    {selection && <label className="card-selection"><input type="checkbox" checked={selection.checked} aria-label={`选择：${project.title}`}
      onChange={(): void => selection.onToggle(project.id)} /><span>{selection.checked ? '已选择' : '选择此项目'}</span></label>}
    <div className="card-top"><span className="project-symbol"><ProjectIcon type={project.type} /></span>
      <span className="card-type">{typeLabel}</span><span className="project-id">#{String(project.id).padStart(3, '0')}</span>
      <button className={`icon-button bookmark ${saved ? 'is-saved' : ''}`} aria-label={`${saved ? '取消收藏' : '收藏'}${project.title}`}
        aria-pressed={saved} onClick={(): void => onSave(project.id)}><BookmarkSimple size={21} weight={saved ? 'fill' : 'regular'} /></button>
    </div>
    <h3><SiteLink href={projectSourceHref(`?project=${project.id}`, source)}>{project.title}</SiteLink></h3>
    <p className="card-description">{project.problem}</p>
    <div className="tags"><span>{project.backend}</span><span>{project.frontend}</span>
      <span className={`difficulty level-${project.level}`}>{project.difficulty}</span></div>
    <div className="card-meta"><span><Stack size={16} /> {project.moduleCount} 个模块</span><span><Clock size={16} /> {project.weeks}</span></div>
    <CompareButton project={project} comparison={comparison} />
    <div className="card-links"><SiteLink href={projectSourceHref(project.reportUrl, source)}><BookOpenText size={17} /> 开题报告</SiteLink>
      <SiteLink href={projectSourceHref(project.functionsUrl, source)}><ListChecks size={18} /> 完整功能清单</SiteLink></div>
  </article>;
}
