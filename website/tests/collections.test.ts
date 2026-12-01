import { describe, expect, it } from 'vitest';
import { defaults, normalizeProjectIds, pageProjects, projects, readFilters } from '../src/utils/catalog';
import { comparisonHref, comparisonProjects, comparisonRows, favoriteDefaults, favoriteProjects, favoritesHref,
  MAX_COMPARISON, projectListTarget, projectSelection, projectSourceHref, readComparisonIds, readFavoriteFilters, toggleProjectId } from '../src/utils/collections';
import { pageHref } from '../src/utils/navigation';
import { readPageRoute } from '../src/utils/routes';

describe('独立收藏与项目对比', () => {
  it('两类独立页面可直接访问，继续兼容资料优先路由', () => {
    expect(readPageRoute('?view=favorites')).toEqual({ kind: 'collection', view: 'favorites' });
    expect(readPageRoute('?view=compare&compare=1,2')).toEqual({ kind: 'collection', view: 'compare' });
    expect(readPageRoute('?view=favorites&document=report-001')).toEqual({ kind: 'document', id: 'report-001' });
    expect(readPageRoute('?view=compare&project=1')).toEqual({ kind: 'collection', view: 'compare' });
  });

  it('对比链接区分未指定与主动清空，过滤非法编号并限制四个不同项目', () => {
    expect(readComparisonIds('?view=compare')).toBeNull();
    expect(readComparisonIds('?compare=')).toEqual([]);
    expect(readComparisonIds('?compare=1,001,2,0,101,3.5,1e2,abc,3,4,5')).toEqual([1, 2, 3, 4]);
    expect(normalizeProjectIds([1, '2', null, 100, 100, -1])).toEqual([1, 100]);
    expect(readComparisonIds(comparisonHref([81, 1, 41, 100, 2]))).toEqual([81, 1, 41, 100]);
  });

  it('选满后不会挤掉已有项目，移除后能继续加入并保持加入顺序', () => {
    const ids = [1, 2, 3, 4];
    expect(toggleProjectId(ids, 5, MAX_COMPARISON)).toEqual(ids);
    expect(toggleProjectId(ids, 999, MAX_COMPARISON)).toEqual(ids);
    const removed = toggleProjectId(ids, 2, MAX_COMPARISON);
    expect(toggleProjectId(removed, 5, MAX_COMPARISON)).toEqual([1, 3, 4, 5]);
    expect(ids).toEqual([1, 2, 3, 4]);
  });

  it('收藏按最近收藏或难度排序，可搜索完整模块，删除后分页自动落入有效范围', () => {
    const ids = [1, 41, 81, 100];
    expect(favoriteProjects(favoriteDefaults, ids).map((item) => item.id)).toEqual([100, 81, 41, 1]);
    expect(favoriteProjects({ ...favoriteDefaults, sort: 'hard' }, ids).map((item) => item.id)).toEqual([41, 100, 81, 1]);
    expect(favoriteProjects({ ...favoriteDefaults, query: '技能与负载派工' }, ids).map((item) => item.id)).toEqual([1]);
    expect(pageProjects(favoriteProjects(favoriteDefaults, ids), 2).page).toBe(1);
    expect(favoriteProjects(favoriteDefaults, [])).toEqual([]);
  });

  it('收藏自己的搜索和分页不覆盖目录条件，也不受目录筛选影响', () => {
    const start = '?type=analysis&backend=Python&page=3&compare=1,2&from=compare';
    const filters = { query: '管理 & 校园', sort: 'easy' as const, page: 2 };
    const href = favoritesHref(filters, start);
    expect(readFavoriteFilters(href)).toEqual(filters);
    expect(readFilters(href)).toEqual(readFilters(start));
    expect(readComparisonIds(href)).toEqual([1, 2]);
    expect(new URLSearchParams(href).has('from')).toBe(false);
    expect(favoriteProjects(readFavoriteFilters(start), [1, 2]).map((item) => item.id)).toEqual([2, 1]);
    expect(readFavoriteFilters('?fpage=-2&fsort=未知')).toEqual(favoriteDefaults);
    expect(readFavoriteFilters('?fpage=999').page).toBe(9);
  });

  it('从收藏进入详情、报告、清单再返回，保留收藏与目录两套页码', () => {
    const start = '?view=favorites&type=management&page=3&fq=管理&fsort=id&fpage=2';
    let href = pageHref(projectSourceHref('?project=19', 'favorites'), start);
    for (const target of ['?document=report-019', '?document=functions-019', '?project=19']) href = pageHref(target, href);
    expect(projectListTarget(href).label).toBe('返回收藏');
    const back = pageHref(projectListTarget(href).href, href);
    expect(readPageRoute(back)).toEqual({ kind: 'collection', view: 'favorites' });
    expect(readFavoriteFilters(back)).toEqual(readFavoriteFilters(start));
    expect(readFilters(back)).toEqual(readFilters(start));
    expect(projectSelection(href, [1, 2, 19], []).map((item) => item.id)).toEqual([1, 2, 19]);
  });

  it('对比详情沿对比加入顺序切换，分享与返回都带着同一组项目', () => {
    const ids = [81, 1, 41];
    const href = pageHref(projectSourceHref('?document=report-001', 'compare', ids), '?type=tool&page=2');
    expect(projectSelection(href, [], readComparisonIds(href)!).map((item) => item.id)).toEqual(ids);
    expect(projectListTarget(href).label).toBe('返回对比');
    const back = pageHref(projectListTarget(href).href, href);
    expect(readComparisonIds(back)).toEqual(ids);
    expect(readPageRoute(back)).toEqual({ kind: 'collection', view: 'compare' });
    expect(readFilters(back)).toEqual({ ...defaults, type: 'tool', page: 2 });
  });

  it('退出集合到目录或配套资料时清除来源，正常目录仍按原筛选切换', () => {
    const start = '?from=favorites&fq=管理&type=management&backend=Java&frontend=Vue&difficulty=基础&page=2&document=report-036';
    const home = pageHref('#catalog', start);
    expect(projectListTarget(home).label).toBe('返回目录');
    expect(projectSelection(home, [], []).map((item) => item.id)).toEqual([1, 2, 3, 4, 6, 9, 10, 13, 16, 17, 18, 19, 36]);
    expect(projectListTarget(pageHref('?document=guide', start)).label).toBe('返回目录');
    expect(projectListTarget('?from=https://example.com').href).toBe('#catalog');
  });

  it('对比字段来自现有选题资料，隐藏相同项时保留真实差异且不修改原数据', () => {
    const selected = comparisonProjects([1, 2]);
    const rows = comparisonRows(selected);
    expect(rows.find((row) => row.label === '完整模块目录')?.values).toEqual(selected.map((project) => project.modules.join('\n')));
    expect(rows.find((row) => row.label === '后端 / 核心技术')?.values).toEqual(selected.map((project) => project.backendLabel));
    expect(comparisonRows(selected, true).find((row) => row.label === '预计难度')).toBeUndefined();
    expect(comparisonRows(selected, true).find((row) => row.label === '要解决的问题')?.values).toEqual(selected.map((project) => project.problem));
    expect(comparisonRows([projects[0]], true)).toEqual(comparisonRows([projects[0]]));
    expect(selected.map((project) => project.id)).toEqual([1, 2]);
  });
});
