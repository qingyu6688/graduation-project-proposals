import GithubSlugger from 'github-slugger';
import type { ProjectModule } from '../types/catalog';
import type { FeatureIdentity, ModuleFilters } from '../types/modules';

export const moduleDefaults: ModuleFilters = { query: '', priority: '', role: '', kind: '', status: '' };
const FILTER_KEYS = { query: 'mq', priority: 'mp', role: 'mr', kind: 'mk', status: 'ms' } as const;

export function moduleCode(projectId: number, index: number): string {
  return `${String(projectId).padStart(3, '0')}-M${String(index + 1).padStart(2, '0')}`;
}
export function featureCode(projectId: number, index: number, feature: number): string {
  return `${moduleCode(projectId, index)}-F${String(feature + 1).padStart(2, '0')}`;
}
export function moduleAnchor(module: ProjectModule, index: number): string {
  return new GithubSlugger().slug(`M${String(index + 1).padStart(2, '0')} ${module.name}（${module.priority}）`);
}
export function featureIdentities(projectId: number, modules: readonly ProjectModule[]): FeatureIdentity[] {
  return modules.flatMap((module, index) => module.features.map((text, feature) => ({
    id: featureCode(projectId, index, feature), text, required: module.priority === '必做',
  })));
}
export function moduleRoles(modules: readonly ProjectModule[]): string[] {
  return [...new Set(modules.flatMap((module) => module.roles.split('、')))];
}
export function readModuleFilters(search: string, modules: readonly ProjectModule[]): ModuleFilters {
  const params = new URLSearchParams(search.split('#')[0]);
  const allowed = { priority: ['必做', '可选扩展'], role: moduleRoles(modules),
    kind: [...new Set(modules.map((module) => module.kind))], status: ['未完成', '已完成'] };
  const result = { ...moduleDefaults, query: (params.get('mq') ?? '').slice(0, 200) };
  for (const key of ['priority', 'role', 'kind', 'status'] as const) {
    const value = params.get(FILTER_KEYS[key]) ?? '';
    result[key] = allowed[key].includes(value) ? value : '';
  }
  return result;
}
export function moduleFilterHref(search: string, hash: string, filters: ModuleFilters): string {
  const params = new URLSearchParams(search);
  for (const key of Object.keys(FILTER_KEYS) as Array<keyof ModuleFilters>) {
    if (filters[key]) params.set(FILTER_KEYS[key], filters[key]); else params.delete(FILTER_KEYS[key]);
  }
  return `?${params.toString()}${hash}`;
}
function normalized(text: string): string { return text.normalize('NFKC').toLowerCase(); }

export interface VisibleModule { module: ProjectModule; index: number; features: number[] }
export function filterModules(projectId: number, modules: readonly ProjectModule[], filters: ModuleFilters, completed: readonly string[]): VisibleModule[] {
  const words = normalized(filters.query).trim().split(/\s+/).filter(Boolean);
  const done = new Set(completed);
  return modules.flatMap((module, index): VisibleModule[] => {
    if (filters.priority && module.priority !== filters.priority || filters.kind && module.kind !== filters.kind
      || filters.role && !module.roles.split('、').includes(filters.role)) return [];
    const context = [module.name, module.roles, module.kind, module.priority, ...module.pages].join(' ');
    const features = module.features.flatMap((feature, number): number[] => {
      const id = featureCode(projectId, index, number);
      if (filters.status === '已完成' && !done.has(id) || filters.status === '未完成' && done.has(id)) return [];
      return words.every((word) => normalized(`${id} ${context} ${feature}`).includes(word)) ? [number] : [];
    });
    return features.length ? [{ module, index, features }] : [];
  });
}
export function progressMarkdown(markdown: string, completed: readonly string[]): string {
  const done = new Set(completed);
  return markdown.replace(/^- \[[ xX]\] (\d{3}-M\d{2}-F\d{2})：/gm,
    (_, id: string) => `- [${done.has(id) ? 'x' : ' '}] ${id}：`);
}
export function csvCell(value: string): string {
  const safe = /^[\s]*[=+@-]/u.test(value.normalize('NFKC')) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
export function moduleCsv(projectId: number, visible: readonly VisibleModule[], completed: readonly string[], includeDesign: boolean): string {
  const rows = [['功能编号', '模块', '范围', '层次', '角色', '页面', '功能', '个人状态', '输入', '输出', '验收条件',
    ...(includeDesign ? ['建议接口或调用', '建议数据关联', '权限参考', '输入校验参考', '测试步骤与预期'] : [])]];
  for (const { module, index, features } of visible) for (const feature of features) {
    const id = featureCode(projectId, index, feature);
    const design = module.design.features[feature];
    rows.push([id, module.name, module.priority, module.kind, module.roles, module.pages.join('、'), module.features[feature],
      completed.includes(id) ? '已完成（个人标记）' : '未完成', module.inputs, module.outputs, module.acceptance,
      ...(includeDesign ? [design.entry, design.data, design.permission.map((item) => `${item.role}：${item.access}`).join('\n'),
        design.validation.join('\n'), design.tests.map((item) => `${item.name}：${item.steps}\n预期：${item.expected}`).join('\n')] : [])]);
  }
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}
