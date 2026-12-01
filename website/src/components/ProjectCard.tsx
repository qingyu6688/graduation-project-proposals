import type { JSX } from 'react';
import { BookmarkSimple, BookOpenText, ListChecks, Clock, Stack } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import { ProjectIcon } from './ProjectIcon';
import { projectTypes } from '../utils/catalog';

interface Props { project: Project; saved: boolean; onSave: (id: number) => void; onOpen: (id: number) => void }

export function ProjectCard({ project, saved, onSave, onOpen }: Props): JSX.Element {
  const typeLabel = projectTypes.find((type) => type.key === project.type)?.label;
  return <article className="project-card">
    <div className="card-top"><span className="project-symbol"><ProjectIcon type={project.type} /></span>
      <span className="card-type">{typeLabel}</span><span className="project-id">#{String(project.id).padStart(3, '0')}</span>
      <button className={`icon-button bookmark ${saved ? 'is-saved' : ''}`} aria-label={`${saved ? '取消收藏' : '收藏'}${project.title}`}
        aria-pressed={saved} onClick={(): void => onSave(project.id)}><BookmarkSimple size={21} weight={saved ? 'fill' : 'regular'} /></button>
    </div>
    <h3><button onClick={(): void => onOpen(project.id)}>{project.title}</button></h3>
    <p className="card-description">{project.problem}</p>
    <div className="tags"><span>{project.backend}</span><span>{project.frontend}</span>
      <span className={`difficulty level-${project.level}`}>{project.difficulty}</span></div>
    <div className="card-meta"><span><Stack size={16} /> {project.moduleCount} 个模块</span><span><Clock size={16} /> {project.weeks}</span></div>
    <div className="card-links"><a href={project.reportUrl} target="_blank" rel="noreferrer"><BookOpenText size={17} /> 开题报告</a>
      <a href={project.functionsUrl} target="_blank" rel="noreferrer"><ListChecks size={18} /> 完整功能清单</a></div>
  </article>;
}
