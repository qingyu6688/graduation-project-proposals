import { describe, expect, it } from 'vitest';
import { projects, readFilters } from '../src/utils/catalog';
import { readPageRoute } from '../src/utils/routes';
import { pageHref } from '../src/utils/navigation';

describe('独立项目详情路由', () => {
  it('100个原项目链接都打开对应详情，非法编号进入缺失页面', () => {
    for (const project of projects) expect(readPageRoute(`?project=${project.id}`)).toEqual({ kind: 'project', id: project.id });
    expect(readPageRoute('?project=001')).toEqual({ kind: 'project', id: 1 });
    for (const id of ['', '0', '-1', '101', '1.5', 'Infinity', '不存在']) {
      expect(readPageRoute(`?project=${id}`)).toEqual({ kind: 'project', id: null });
    }
    expect(readPageRoute('')).toEqual({ kind: 'home' });
  });

  it('资料和辅助页面优先于旧链接中残留的项目编号', () => {
    expect(readPageRoute('?project=1&document=report-002#三研究目标')).toEqual({ kind: 'document', id: 'report-002' });
    expect(readPageRoute('?project=1&view=downloads')).toEqual({ kind: 'resource', view: 'downloads' });
    expect(readPageRoute('?view=feedback')).toEqual({ kind: 'resource', view: 'feedback' });
    expect(readPageRoute('?view=unknown')).toEqual({ kind: 'home' });
  });

  it('介绍、报告、清单和目录往返时不丢失筛选和分页', () => {
    const start = '?type=analysis&backend=Python&frontend=React&difficulty=进阶&sort=hard&saved=1&page=2';
    const introduction = pageHref('?project=41', start);
    expect(readPageRoute(introduction)).toEqual({ kind: 'project', id: 41 });
    const report = pageHref('?document=report-041', introduction);
    expect(readPageRoute(report)).toEqual({ kind: 'document', id: 'report-041' });
    const functions = pageHref('?document=functions-041', report);
    expect(readPageRoute(functions)).toEqual({ kind: 'document', id: 'functions-041' });
    const back = pageHref('?project=41', functions);
    expect(readPageRoute(back)).toEqual({ kind: 'project', id: 41 });
    expect(readFilters(pageHref('#catalog', back).split('#')[0])).toEqual(readFilters(start));
  });
});
