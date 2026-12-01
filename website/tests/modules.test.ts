import { describe, expect, it } from 'vitest';
import { loadModules } from '../src/api/modules';
import { loadDocument } from '../src/api/documents';
import { projects } from '../src/utils/catalog';
import { documentHeadings } from '../src/utils/documents';
import { csvCell, featureIdentities, filterModules, moduleAnchor, moduleCsv, moduleDefaults, moduleFilterHref, progressMarkdown, readModuleFilters } from '../src/utils/modules';

const modules = await loadModules(1);
const identities = featureIdentities(1, modules);

describe('功能模块筛选与导出', () => {
  it('模块名称、功能编号、页面、全角和组合关键词均可查找，保留原编号', () => {
    expect(filterModules(1, modules, { ...moduleDefaults, query: '００１－Ｍ０３－Ｆ０２' }, [])[0].features).toEqual([1]);
    expect(filterModules(1, modules, { ...moduleDefaults, query: '工种 筛选' }, [])[0].index).toBe(2);
    expect(filterModules(1, modules, { ...moduleDefaults, query: '派工调度台' }, [])[0].features).toEqual([0, 1, 2]);
    expect(filterModules(1, modules, { ...moduleDefaults, query: '不存在功能xyz' }, [])).toEqual([]);
  });
  it('范围、角色、层次与完成状态取交集', () => {
    expect(filterModules(1, modules, { ...moduleDefaults, priority: '可选扩展' }, [])).toHaveLength(1);
    expect(filterModules(1, modules, { ...moduleDefaults, role: '学生', kind: '核心业务' }, [])).toHaveLength(3);
    expect(filterModules(1, modules, { ...moduleDefaults, role: '学生', priority: '可选扩展' }, [])).toEqual([]);
    expect(filterModules(1, modules, { ...moduleDefaults, status: '已完成' }, ['001-M03-F02'])[0].features).toEqual([1]);
    const pending = filterModules(1, modules, { ...moduleDefaults, status: '未完成' }, ['001-M03-F02']);
    expect(pending.flatMap((item) => item.features)).toHaveLength(57);
  });
  it('筛选参数独立保存，保留目录、收藏来源、对比和页码', () => {
    const search = '?q=Java&page=2&from=favorites&fq=校园&fpage=3&compare=5,7&document=functions-001';
    const filters = { query: '派工', priority: '必做', role: '学生', kind: '核心业务', status: '未完成' };
    const href = moduleFilterHref(search, '#m03-技能与负载派工必做', filters);
    expect(readModuleFilters(href, modules)).toEqual(filters);
    const params = new URLSearchParams(href.split('#')[0]);
    for (const [key, value] of new URLSearchParams(search)) expect(params.get(key)).toBe(value);
    expect(moduleFilterHref(href.split('#')[0], '', moduleDefaults)).not.toContain('mq=');
    expect(readModuleFilters('?mp=未知&mr=未知&mk=未知&ms=未知', modules)).toEqual(moduleDefaults);
  });
  it('100题的旧模块章节锚点仍可定位，5351项均有完整设计参考', async () => {
    let count = 0;
    for (const project of projects) {
      const items = await loadModules(project.id);
      const content = await loadDocument(`functions-${String(project.id).padStart(3, '0')}`);
      const headings = documentHeadings(content.markdown);
      for (const [index, module] of items.entries()) {
        expect(headings.some((heading) => heading.id === moduleAnchor(module, index))).toBe(true);
        expect(module.design.features).toHaveLength(module.features.length);
        expect(module.design.fields.length).toBeGreaterThan(0);
        for (const design of module.design.features) {
          expect(design.permission.length).toBeGreaterThan(0);
          expect(design.validation.length).toBeGreaterThan(1);
          expect(design.tests.map((test) => test.name)).toEqual(['正常路径', '无效输入', '权限边界', '重复与失败恢复']);
          expect(content.markdown).toContain(`**${design.id} 实施参考**`);
          count += 1;
        }
      }
    }
    expect(count).toBe(5351);
  });
  it('个人进度Markdown只改功能复选框，不修改原始资料和设计内容', async () => {
    const content = await loadDocument('functions-001');
    const copy = progressMarkdown(content.markdown, ['001-M03-F02']);
    expect(copy.match(/^- \[x\]/gm)).toHaveLength(1);
    expect(copy).toContain('- [x] 001-M03-F02：');
    expect(copy).toContain('- [ ] 001-M01-F01：');
    expect(content.markdown).not.toContain('- [x]');
    expect(progressMarkdown(copy, [])).toBe(content.markdown);
    expect(identities).toHaveLength(58);
  });
  it('CSV仅导出命中项和个人状态，包含可选的设计参考', () => {
    const visible = filterModules(1, modules, { ...moduleDefaults, query: '001-M03-F02' }, []);
    const csv = moduleCsv(1, visible, ['001-M03-F02'], false);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('已完成（个人标记）');
    expect(csv).toContain('001-M03-F02');
    expect(csv).not.toContain('001-M03-F01');
    expect(csv).not.toContain('建议接口或调用');
    expect(moduleCsv(1, visible, [], true)).toContain('建议接口或调用');
  });
  it('CSV处理引号、逗号、换行和公式前缀', () => {
    expect(csvCell('甲,"乙"\n丙')).toBe('"甲,""乙""\n丙"');
    for (const text of ['=1+1', '+cmd', '-cmd', '@SUM(1)', ' \t=1', '＝1']) expect(csvCell(text)).toBe(`"'${text}"`);
  });
});
