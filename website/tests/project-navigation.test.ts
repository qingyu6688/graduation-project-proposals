import { describe, expect, it } from 'vitest';
import { defaults, filterProjects, getProjectNeighbors, pageProjects, projects, readFilters, writeFilters } from '../src/utils/catalog';
import { pageHref } from '../src/utils/navigation';
import { projectSectionHref, readPageRoute } from '../src/utils/routes';
import type { ProjectSection } from '../src/types/route';

describe('按筛选结果切换项目', () => {
  it('按完整筛选结果前后切换，跳过不匹配的编号', () => {
    const selected = filterProjects({ ...defaults, type: 'analysis', backend: 'Python', frontend: 'React', difficulty: '进阶' }, []);
    expect(selected.map((project) => project.id)).toEqual([34, 35, 37, 38, 54]);
    const neighbors = getProjectNeighbors(37, selected);
    expect(neighbors.position).toBe(3);
    expect(neighbors.total).toBe(5);
    expect(neighbors.previous?.id).toBe(35);
    expect(neighbors.next?.id).toBe(38);
    const search = filterProjects({ ...defaults, query: '校园 报修' }, []);
    expect(getProjectNeighbors(1, search)).toMatchObject({ position: 1, total: 1, previous: null, next: null });
  });

  it('收藏与难度排序共同决定相邻项目，取消收藏后不会跳出筛选范围', () => {
    const filters = { ...defaults, saved: true, sort: 'hard' as const };
    const selected = filterProjects(filters, [1, 41, 81, 100]);
    expect(selected.map((project) => project.id)).toEqual([41, 100, 81, 1]);
    expect(getProjectNeighbors(81, selected)).toMatchObject({ position: 3, total: 4, previous: { id: 100 }, next: { id: 1 } });
    expect(getProjectNeighbors(81, filterProjects(filters, [1, 41, 100])))
      .toEqual({ position: 0, total: 3, previous: null, next: null });
  });

  it('跨目录分页切换项目，返回时保持进入详情前的筛选与页码', () => {
    const filters = { ...defaults, type: 'management', backend: 'Java', frontend: 'Vue', difficulty: '基础', page: 2 };
    const selected = filterProjects(filters, []);
    expect(pageProjects(selected, 2).items.map((project) => project.id)).toEqual([36]);
    const previous = getProjectNeighbors(36, selected).previous!;
    expect(previous.id).toBe(19);
    const href = pageHref(projectSectionHref(previous, 'overview'), writeFilters({ ...filters, project: 36 }));
    expect(readPageRoute(href)).toEqual({ kind: 'project', id: 19 });
    expect(readFilters(href).page).toBe(2);
    expect(readFilters(pageHref('#catalog', href).split('#')[0])).toEqual(filters);
  });

  it('首尾不循环，空结果、单项及不匹配的项目不提供无效方向', () => {
    const selected = [projects[0], projects[40]];
    expect(getProjectNeighbors(1, selected)).toMatchObject({ position: 1, previous: null, next: { id: 41 } });
    expect(getProjectNeighbors(41, selected)).toMatchObject({ position: 2, previous: { id: 1 }, next: null });
    expect(getProjectNeighbors(1, [projects[0]])).toEqual({ position: 1, total: 1, previous: null, next: null });
    expect(getProjectNeighbors(1, [])).toEqual({ position: 0, total: 0, previous: null, next: null });
    expect(getProjectNeighbors(99, selected)).toEqual({ position: 0, total: 2, previous: null, next: null });
  });

  it('介绍、报告和清单切换相邻项目时保留当前资料类型与筛选参数', () => {
    const filters = { ...defaults, query: '系统', type: 'analysis', sort: 'hard' as const, page: 2 };
    const sections: ProjectSection[] = ['overview', 'report', 'functions'];
    for (const section of sections) {
      const href = pageHref(projectSectionHref(projects[36], section), writeFilters(filters));
      const route = readPageRoute(href);
      expect(route).toEqual(section === 'overview' ? { kind: 'project', id: 37 } : { kind: 'document', id: `${section}-037` });
      expect(readFilters(href)).toEqual({ ...filters, project: section === 'overview' ? 37 : null });
    }
  });
});
