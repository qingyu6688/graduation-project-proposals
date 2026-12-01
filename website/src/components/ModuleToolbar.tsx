import type { JSX } from 'react';
import type { ProjectModule } from '../types/catalog';
import type { ModuleFilters } from '../types/modules';
import { moduleRoles } from '../utils/modules';

interface Props { modules: readonly ProjectModule[]; filters: ModuleFilters; update: (value: Partial<ModuleFilters>) => void }
export function ModuleToolbar({ modules, filters, update }: Props): JSX.Element {
  const selects = [
    { key: 'priority', label: '功能范围', values: ['必做', '可选扩展'] },
    { key: 'role', label: '参与角色', values: moduleRoles(modules) },
    { key: 'kind', label: '业务层次', values: [...new Set(modules.map((module) => module.kind))] },
    { key: 'status', label: '个人完成状态', values: ['未完成', '已完成'] },
  ] as const;
  return <div className="module-filters no-print" role="search" aria-label="查找本题功能">
    <label className="module-search">搜索模块或功能<input type="search" maxLength={200} value={filters.query}
      placeholder="功能名称、编号、页面；空格组合搜索" onChange={(event): void => update({ query: event.target.value })} /></label>
    {selects.map(({ key, label, values }) => <label key={key}>{label}<select value={filters[key]} onChange={(event): void => update({ [key]: event.target.value })}>
      <option value="">全部</option>{values.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>)}
  </div>;
}
