import type { JSX } from 'react';
import { BookOpenText, ListChecks, SquaresFour } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import type { ProjectSection } from '../types/route';
import { SiteLink } from './SiteLink';
import { ProjectPager } from './ProjectPager';
import { projectSectionHref } from '../utils/routes';

interface Props { project: Project; current: ProjectSection; selection: Project[]; placement?: 'top' | 'bottom' }

export function ProjectNavigation({ project, current, selection, placement = 'top' }: Props): JSX.Element {
  return <div className={placement === 'bottom' ? 'project-navigation-bottom' : undefined}>
    <nav className="reader-switch" aria-label={placement === 'bottom' ? '底部项目资料' : '当前项目资料'}>
      <SiteLink href={projectSectionHref(project, 'overview')} aria-current={current === 'overview' ? 'page' : undefined}><SquaresFour size={18} />项目介绍</SiteLink>
      <SiteLink href={projectSectionHref(project, 'report')} aria-current={current === 'report' ? 'page' : undefined}><BookOpenText size={18} />开题报告</SiteLink>
      <SiteLink href={projectSectionHref(project, 'functions')} aria-current={current === 'functions' ? 'page' : undefined}><ListChecks size={19} />完整功能清单</SiteLink>
    </nav><ProjectPager project={project} section={current} selection={selection} placement={placement} />
  </div>;
}
