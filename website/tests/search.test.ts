import { describe, expect, it } from 'vitest';
import { defaults, filterProjects, getProjectNeighbors, pageProjects, projects, readFilters, writeFilters } from '../src/utils/catalog';
import { favoriteDefaults, favoriteProjects, projectSelection } from '../src/utils/collections';
import { pageHref } from '../src/utils/navigation';
import { createProjectMatcher } from '../src/utils/search';

const searchIds = (query: string): number[] => filterProjects({ ...defaults, query }, []).map((project) => project.id);

describe('技术简称搜索', () => {
  it('TS与TypeScript都返回96题，不因Qt Widgets误命中原生桌面项目', () => {
    const expected = projects.filter((project) => project.frontend !== 'PySide6').map((project) => project.id);
    expect(expected).toHaveLength(96);
    for (const query of ['TS', 'ts', 'tS', 'TypeScript', '  ＴＳ  ']) {
      expect(searchIds(query)).toEqual(expected);
    }
    expect(searchIds('Widgets')).toEqual([55, 83, 87, 90]);
    expect(searchIds('TS Widgets')).toEqual([]);
  });

  it.each([
    ['Python', ['py', 'PY', 'Python'], 'Python'],
    ['Node.js', ['node', 'nodejs', 'node.js', 'NodeJS'], 'Node.js'],
    ['Go', ['go', 'golang', 'Golang'], 'Go'],
    ['React', ['react', 'reactjs', 'react.js'], 'React'],
    ['Vue', ['vue', 'vuejs', 'vue.js', 'vue3'], 'Vue'],
    ['PySide6', ['pyside', 'pyside6'], 'PySide6'],
  ])('%s的简称与全称匹配同一组推荐技术', (_name, aliases, technology) => {
    const expected = projects.filter((project) => project.backend === technology || project.frontend === technology).map((project) => project.id);
    expect(expected.length).toBeGreaterThan(0);
    for (const alias of aliases) expect(searchIds(alias)).toEqual(expected);
  });

  it('若依名称统一匹配36题，Java搜索同时包含若依Plus项目', () => {
    const ruoyi = projects.filter((project) => project.backendLabel.includes('RuoYi')).map((project) => project.id);
    expect(ruoyi).toHaveLength(36);
    for (const query of ['若依', '若依Plus', 'ruoyi', 'ruoyi-plus', 'RuoYi-Vue-Plus']) expect(searchIds(query)).toEqual(ruoyi);
    const java = projects.filter((project) => project.backend === 'Java').map((project) => project.id);
    expect(java).toHaveLength(40);
    expect(searchIds('Java')).toEqual(java);
  });

  it('技术简称可和中文、编号组合，继续按多个词取交集', () => {
    expect(searchIds('TS 校园 报修')).toEqual([1]);
    expect(searchIds('001 ts')).toEqual([1]);
    expect(searchIds('py react')).toEqual(searchIds('Python React'));
    expect(searchIds('ts 技能与负载派工')).toEqual([1]);
    expect(searchIds('')).toHaveLength(100);
    expect(searchIds('不存在的简称xyz')).toEqual([]);
  });

  it('主技术词不误匹配Django或框架名称中的其他技术', () => {
    const desktop = { ...projects[0], backend: 'Python', backendLabel: 'Python / Django', frontend: 'PySide6', frontendLabel: 'PySide6 + Qt Widgets' };
    expect(createProjectMatcher('Go')(desktop)).toBe(false);
    expect(createProjectMatcher('TS')(desktop)).toBe(false);
    const ruoyiReact = { ...projects[0], frontend: 'React', frontendLabel: 'React + TypeScript' };
    expect(createProjectMatcher('Vue')(ruoyiReact)).toBe(false);
    expect(createProjectMatcher('React 若依')(ruoyiReact)).toBe(true);
  });

  it('技术名称使用完整词边界，普通名称和模块仍支持片段查询', () => {
    const desktop = { ...projects[54], backendLabel: 'Python', frontendLabel: 'PySide6 / Widgets / TypeScripted', modules: ['导出报告与日志'] };
    expect(createProjectMatcher('TypeScript')(desktop)).toBe(false);
    expect(createProjectMatcher('日志')(desktop)).toBe(true);
    expect(createProjectMatcher('widget')(desktop)).toBe(true);
  });

  it('别名查询沿用筛选、排序、分页与详情返回条件', () => {
    const filters = { ...defaults, query: 'TS', type: 'management', backend: 'Java', frontend: 'Vue', difficulty: '基础', page: 2 };
    const selected = filterProjects(filters, []);
    expect(selected).toHaveLength(13);
    expect(pageProjects(selected, 2).items.map((project) => project.id)).toEqual([36]);
    expect(getProjectNeighbors(36, selected).previous?.id).toBe(19);
    const report = pageHref('?document=report-036', writeFilters(filters));
    expect(readFilters(pageHref('#catalog', report).split('#')[0])).toEqual(filters);
    expect(filterProjects({ ...defaults, query: 'TS', saved: true, sort: 'hard' }, [1, 41, 55, 83]).map((project) => project.id)).toEqual([41, 1]);
  });

  it('收藏搜索和收藏详情的相邻结果共用技术简称匹配', () => {
    const saved = [1, 55, 41, 83];
    expect(favoriteProjects({ ...favoriteDefaults, query: 'TS' }, saved).map((project) => project.id)).toEqual([41, 1]);
    expect(projectSelection('?from=favorites&fq=TS', saved, []).map((project) => project.id)).toEqual([41, 1]);
  });
});
