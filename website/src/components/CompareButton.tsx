import type { JSX } from 'react';
import { Columns, Check } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import type { ProjectCollection } from '../types/collections';
import { MAX_COMPARISON } from '../utils/collections';

export function CompareButton({ project, comparison }: { project: Project; comparison: ProjectCollection }): JSX.Element {
  const selected = comparison.ids.includes(project.id);
  const full = !selected && comparison.ids.length >= MAX_COMPARISON;
  return <button className={`compare-toggle${selected ? ' active' : ''}`} aria-pressed={selected} disabled={full}
    aria-label={`${selected ? '移出对比' : '加入对比'}：${project.title}`} title={full ? `最多对比${MAX_COMPARISON}个选题，请先移除一个` : undefined}
    onClick={(): void => comparison.toggle(project.id)}>{selected ? <Check size={17} /> : <Columns size={17} />}{selected ? '已加入对比' : '加入对比'}</button>;
}
