import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defaults, filterProjects, pageProjects, parseFavorites, projects, projectTypes, readFilters, stats, writeFilters } from '../src/utils/catalog';
import { loadModules } from '../src/api/modules';
import { documents } from '../src/utils/documents';

describe('选题目录与组合筛选', () => {
  it('100题在九种类型中唯一归属，200个文档地址指向真实原文件', () => {
    expect(projects.map((project) => project.id)).toEqual(Array.from({ length: 100 }, (_, index) => index + 1));
    expect(projectTypes).toHaveLength(9);
    for (const type of projectTypes) expect(projects.filter((project) => project.type === type.key)).toHaveLength(type.count);
    for (const project of projects) {
      for (const link of [project.reportUrl, project.functionsUrl]) {
        const url = new URL(link, 'https://example.test/');
        expect(url.origin).toBe('https://example.test');
        const path = documents.find((item) => item.id === url.searchParams.get('document'))?.path;
        expect(path).toBeDefined();
        expect(existsSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)))).toBe(true);
      }
    }
  });

  it('四条件取交集，与已发布索引题数一致', () => {
    const management = filterProjects({ ...defaults, type: 'management', backend: 'Java', frontend: 'Vue', difficulty: '基础' }, []);
    expect(management).toHaveLength(13);
    const analysis = filterProjects({ ...defaults, type: 'analysis', backend: 'Python', frontend: 'React', difficulty: '进阶' }, []);
    expect(analysis).toHaveLength(5);
    expect(filterProjects({ ...defaults, backend: 'Python', frontend: 'React', difficulty: '进阶' }, [])).toHaveLength(17);
    expect(filterProjects({ ...defaults, backend: 'Rust', frontend: 'PySide6' }, [])).toEqual([]);
  });

  it('支持编号、标题、模块与不区分大小写的技术关键词', () => {
    expect(filterProjects({ ...defaults, query: '001' }, []).map((item) => item.id)).toEqual([1]);
    expect(filterProjects({ ...defaults, query: '校园 报修' }, []).map((item) => item.id)).toEqual([1]);
    expect(filterProjects({ ...defaults, query: '技能与负载派工' }, []).map((item) => item.id)).toEqual([1]);
    expect(filterProjects({ ...defaults, query: 'pYtHoN react' }, []).length).toBeGreaterThan(0);
    expect(filterProjects({ ...defaults, query: '没有这种项目xyz' }, [])).toEqual([]);
  });

  it('收藏筛选与排序在分页之前执行', () => {
    expect(filterProjects({ ...defaults, saved: true }, [1, 41, 81]).map((item) => item.id)).toEqual([1, 41, 81]);
    const hard = filterProjects({ ...defaults, sort: 'hard' }, []);
    expect(hard[0].level).toBe(4);
    expect(hard[hard.length - 1].level).toBe(2);
    const pages = Array.from({ length: 9 }, (_, index) => pageProjects(hard, index + 1).items).flat();
    expect(pages).toEqual(hard);
    expect(pageProjects([], 100)).toEqual({ items: [], page: 1, pages: 1 });
    expect(pageProjects(hard.slice(0, 5), 9).page).toBe(1);
  });

  it('链接可以还原筛选和项目详情，并防御无效查询参数', () => {
    const value = { ...defaults, query: '报修 & 权限', type: 'management', backend: 'Java', difficulty: '基础', saved: true, project: 1, page: 2 };
    expect(readFilters(writeFilters(value))).toEqual(value);
    expect(readFilters('?page=-1&type=不存在&sort=未知&project=1000&backend=%3Cscript%3E')).toEqual(defaults);
    expect(readFilters('?page=Infinity').page).toBe(1);
    expect(readFilters('?page=999').page).toBe(9);
  });

  it('损坏的收藏不会导致白屏，非法编号和重复记录被过滤', () => {
    expect(parseFavorites('不是JSON')).toEqual([]);
    expect(parseFavorites('{"id":1}')).toEqual([]);
    expect(parseFavorites('[1,1,"2",2,0,101,null,3.5]')).toEqual([1, 2]);
  });

  it('详情完整模块及功能点与100题摘要一致', async () => {
    let moduleCount = 0;
    let featureCount = 0;
    for (const project of projects) {
      const modules = await loadModules(project.id);
      expect(modules.map((module) => module.name)).toEqual(project.modules);
      expect(modules).toHaveLength(project.moduleCount);
      const count = modules.reduce((sum, module) => sum + module.features.length, 0);
      expect(count).toBe(project.featureCount);
      moduleCount += modules.length;
      featureCount += count;
    }
    expect(moduleCount).toBe(stats.modules);
    expect(featureCount).toBe(stats.features);
    expect(featureCount).toBe(5351);
    await expect(loadModules(999)).rejects.toThrow('未找到');
  });
});
