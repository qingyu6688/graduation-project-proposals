import { useState, type JSX } from 'react';
import { MagnifyingGlass, SlidersHorizontal, BookmarkSimple, X, FunnelSimple, CaretDown } from '@phosphor-icons/react';
import type { Filters } from '../types/catalog';
import type { ProjectCollection } from '../types/collections';
import { backends, difficulties, filterProjects, frontends, pageProjects, projectTypes, projects } from '../utils/catalog';
import { ProjectCard } from './ProjectCard';
import { Pagination } from './Pagination';
import { SiteLink } from './SiteLink';
import { comparisonHref, MAX_COMPARISON } from '../utils/collections';

interface Props {
  filters: Filters; update: (patch: Partial<Filters>) => void; reset: () => void;
  favorites: number[]; onSave: (id: number) => void; temporary: boolean;
  comparison: ProjectCollection;
}

function FilterSelect({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (value: string) => void;
}): JSX.Element {
  return <label className="filter-field"><span>{label}</span><span className="select-wrap">
    <select aria-label={label} value={value} onChange={(event): void => onChange(event.target.value)}><option value="">全部{label}</option>
      {options.map((option) => <option key={option}>{option}</option>)}</select><CaretDown size={15} />
  </span></label>;
}

function AdvancedFilters({ filters, update }: Pick<Props, 'filters' | 'update'>): JSX.Element {
  return <div id="advanced-filters" className="advanced-filters">
    <FilterSelect label="后端技术" options={backends} value={filters.backend} onChange={(value): void => update({ backend: value })} />
    <FilterSelect label="前端技术" options={frontends} value={filters.frontend} onChange={(value): void => update({ frontend: value })} />
    <FilterSelect label="难度" options={difficulties} value={filters.difficulty} onChange={(value): void => update({ difficulty: value })} />
    <p>条件同时匹配，按当前推荐方案筛选。<br />更多可选技术见对应开题报告。</p>
  </div>;
}

export function Catalog({ filters, update, reset, favorites, onSave, temporary, comparison }: Props): JSX.Element {
  const [advanced, setAdvanced] = useState(Boolean(filters.backend || filters.frontend || filters.difficulty));
  const selected = filterProjects(filters, favorites);
  const pagination = pageProjects(selected, filters.page);
  const active = [filters.query, filters.type, filters.backend, filters.frontend, filters.difficulty, filters.saved].filter(Boolean).length;
  const filterCount = [filters.backend, filters.frontend, filters.difficulty].filter(Boolean).length;
  const turnPage = (page: number): void => {
    update({ page });
    document.getElementById('catalog-controls')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  return <section className="catalog-section shell section" id="catalog" aria-labelledby="catalog-title">
    <div className="section-heading"><h2 id="catalog-title">找到你想做的项目</h2><p>先选方向，再看细节。每一个选题，都有明确的研究问题和实现边界。</p></div>
    <div id="catalog-controls" className="catalog-controls">
      <div className="search-row"><label className="search-box"><MagnifyingGlass size={21} /><span className="sr-only">搜索选题</span>
        <input value={filters.query} onChange={(event): void => update({ query: event.target.value })} maxLength={120} placeholder="搜索选题名称、编号、技术或功能模块…" type="search" /></label>
        <button className={`button button-outline filter-toggle ${advanced ? 'active' : ''}`} aria-expanded={advanced} aria-controls="advanced-filters"
          onClick={(): void => setAdvanced(!advanced)}><SlidersHorizontal size={20} /> 技术与难度{filterCount > 0 && <span className="filter-count">{filterCount}</span>}</button>
      </div>
      {advanced && <AdvancedFilters filters={filters} update={update} />}
      <div className="type-tabs" aria-label="按项目类型筛选">
        {[{ key: '', label: '全部项目', count: projects.length }, ...projectTypes].map((type) =>
          <button key={type.key} className={filters.type === type.key ? 'type-tab selected' : 'type-tab'} aria-pressed={filters.type === type.key}
            onClick={(): void => update({ type: type.key })}>{type.label}<span>{type.count}</span></button>)}
      </div>
    </div>
    <div className="results-toolbar"><p role="status">共 <strong>{selected.length}</strong> 个选题{active > 0 && <button className="reset-link" onClick={reset}>清除筛选 <X size={13} /></button>}</p>
      <div><button className={filters.saved ? 'saved-filter active' : 'saved-filter'} aria-pressed={filters.saved} onClick={(): void => update({ saved: !filters.saved })}>
        <BookmarkSimple size={17} weight={filters.saved ? 'fill' : 'regular'} /> 我的收藏 <span>{favorites.length}</span></button>
        <label className="select-wrap sort-select"><span className="sr-only">选题排序</span><select value={filters.sort} onChange={(event): void => update({ sort: event.target.value as Filters['sort'] })}>
          <option value="id">按编号排序</option><option value="easy">从基础到挑战</option><option value="hard">从挑战到基础</option></select><CaretDown size={14} /></label></div>
    </div>
    {temporary && <p className="storage-notice" role="status">当前浏览器未开放本地存储，收藏仅在本页保留。</p>}
    <div className="collection-shortcuts"><SiteLink href="?view=favorites">管理我的收藏（{favorites.length}）</SiteLink>
      <SiteLink href={comparisonHref(comparison.ids)}>查看项目对比（{comparison.ids.length} / {MAX_COMPARISON}）</SiteLink></div>
    {comparison.temporary && <p className="storage-notice" role="status">当前浏览器无法保存对比选择，本次选择仅在当前页面保留。</p>}
    {selected.length ? <div className="project-grid">{pagination.items.map((project) => <ProjectCard key={project.id} project={project} saved={favorites.includes(project.id)} onSave={onSave} comparison={comparison} />)}</div>
      : <div className="empty-state"><FunnelSimple size={38} /><h3>{filters.saved && favorites.length === 0 ? '还没有收藏的选题' : '暂时没有匹配的选题'}</h3>
        <p>{filters.saved && favorites.length === 0 ? '在感兴趣的项目右上角点击收藏，方便之后比较。' : '试试减少筛选条件，或换一个关键词。'}</p><button className="button button-primary" onClick={reset}>浏览全部项目</button></div>}
    <Pagination page={pagination.page} pages={pagination.pages} onChange={turnPage} />
    <p className="catalog-note">周期为单人完成核心功能的估算，另留测试、论文和答辩时间。完整 14 周计划见开题报告。</p>
  </section>;
}
