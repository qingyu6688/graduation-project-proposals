import { useEffect, useRef, useState, type JSX } from 'react';
import { BookmarkSimple, CaretDown, Columns, LinkSimple, MagnifyingGlass, X } from '@phosphor-icons/react';
import type { Project } from '../types/catalog';
import type { ProjectCollection } from '../types/collections';
import { defaults, filterProjects } from '../utils/catalog';
import { comparisonHref, comparisonProjects, comparisonRows, MAX_COMPARISON, projectSourceHref } from '../utils/collections';
import { pageHref, replaceLocation, restorePosition } from '../utils/navigation';
import { SiteLink } from '../components/SiteLink';

function ProjectPicker({ comparison }: { comparison: ProjectCollection }): JSX.Element {
  const [query, setQuery] = useState('');
  const [choice, setChoice] = useState(0);
  const candidates = filterProjects({ ...defaults, query }, []).filter((project) => !comparison.ids.includes(project.id));
  const selectedId = candidates.some((project) => project.id === choice) ? choice : candidates[0]?.id ?? 0;
  const full = comparison.ids.length >= MAX_COMPARISON;
  return <form className="comparison-picker" onSubmit={(event): void => { event.preventDefault(); if (!full && selectedId) comparison.toggle(selectedId); }}>
    <label className="search-box"><MagnifyingGlass size={20} /><span className="sr-only">搜索待对比选题</span><input type="search" maxLength={120} value={query}
      onChange={(event): void => setQuery(event.target.value)} placeholder="搜索要加入的选题…" /></label>
    <label className="select-wrap"><span className="sr-only">选择对比项目</span><select value={selectedId} disabled={full || !candidates.length} onChange={(event): void => setChoice(Number(event.target.value))}>
      {candidates.length ? candidates.map((project) => <option key={project.id} value={project.id}>#{String(project.id).padStart(3, '0')} {project.title}</option>) : <option value={0}>没有匹配的选题</option>}</select><CaretDown size={15} /></label>
    <button className="button button-primary" type="submit" disabled={full || !selectedId}>加入对比</button>
    <p>{full ? `已选满${MAX_COMPARISON}个项目，移除一个后可以继续添加。` : '也可以在项目目录、收藏页或项目介绍页加入对比。'}</p>
  </form>;
}

function ComparisonTable({ selected, comparison, favorites, onSave, onlyDifferent }: {
  selected: Project[]; comparison: ProjectCollection; favorites: number[]; onSave: (id: number) => void; onlyDifferent: boolean;
}): JSX.Element {
  const rows = comparisonRows(selected, onlyDifferent);
  return <div className="comparison-scroll" role="region" aria-label="项目逐项对比表，可横向和纵向滚动" tabIndex={0}>
    <table className="comparison-table" style={{ minWidth: `calc(var(--compare-label-width) + ${selected.length} * var(--compare-column-width))` }}>
      <caption className="sr-only">所选项目的技术栈、难度、周期和完整模块对比</caption>
      <colgroup><col style={{ width: 'var(--compare-label-width)' }} />{selected.map((project) => <col key={project.id} />)}</colgroup>
      <thead><tr><th scope="col" className="comparison-corner">比较项目</th>{selected.map((project) => <th scope="col" key={project.id}>
        <div className="comparison-project"><span className="project-id">#{String(project.id).padStart(3, '0')}</span>
          <button className="icon-button" aria-label={`移出对比：${project.title}`} onClick={(): void => comparison.toggle(project.id)}><X size={18} /></button></div>
        <SiteLink className="comparison-title" href={projectSourceHref(`?project=${project.id}`, 'compare', comparison.ids)}>{project.title}</SiteLink>
        <button className="text-action" aria-pressed={favorites.includes(project.id)} onClick={(): void => onSave(project.id)}>
          <BookmarkSimple size={16} weight={favorites.includes(project.id) ? 'fill' : 'regular'} />{favorites.includes(project.id) ? '已收藏' : '收藏选题'}</button>
      </th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{row.values.map((value, index) => <td key={selected[index].id}>{value}</td>)}</tr>)}</tbody>
      <tfoot><tr><th scope="row">对应资料</th>{selected.map((project) => <td key={project.id}><div className="comparison-links">
        <SiteLink href={projectSourceHref(`?project=${project.id}`, 'compare', comparison.ids)}>项目介绍</SiteLink><SiteLink href={projectSourceHref(project.reportUrl, 'compare', comparison.ids)}>开题报告</SiteLink>
        <SiteLink href={projectSourceHref(project.functionsUrl, 'compare', comparison.ids)}>完整功能清单</SiteLink></div></td>)}</tr></tfoot>
    </table>
  </div>;
}

interface Props { comparison: ProjectCollection; favorites: number[]; onSave: (id: number) => void; location: string }

export default function ComparePage({ comparison, favorites, onSave, location }: Props): JSX.Element {
  const selected = comparisonProjects(comparison.ids);
  const onlyDifferent = new URLSearchParams(location.split('#')[0]).get('differences') === '1';
  const [message, setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = '项目对比 · 毕设选题库'; heading.current?.focus({ preventScroll: true }); restorePosition(); }, []);
  const changeDifferences = (checked: boolean): void => {
    const params = new URLSearchParams(window.location.search);
    if (checked) params.set('differences', '1'); else params.delete('differences');
    replaceLocation(`?${params.toString()}`);
  };
  const copyLink = async (): Promise<void> => {
    const href = pageHref(comparisonHref(comparison.ids), window.location.search);
    replaceLocation(href);
    try { await navigator.clipboard.writeText(new URL(href, window.location.href).href); setMessage('对比链接已复制，打开链接即可查看这些选题。'); }
    catch { setMessage('复制未成功，请复制浏览器地址栏中的链接。'); }
  };
  return <main id="top" className="reader-page shell collection-page">
    <header className="reader-heading"><span className="reader-eyebrow"><Columns size={20} /> 放在一起，比较清楚</span>
      <h1 ref={heading} tabIndex={-1}>项目对比</h1><p>从技术和工作量，到研究问题和功能范围，逐项选择更适合自己的方向。</p>
      <div className="reader-actions"><SiteLink className="button button-outline" href="#catalog">继续选择项目</SiteLink><SiteLink className="button button-outline" href="?view=favorites">从收藏中选择</SiteLink>
        <button className="button button-quiet" disabled={!selected.length} onClick={(): void => { void copyLink(); }}><LinkSimple size={18} />复制对比链接</button>
        <button className="text-action" disabled={!selected.length} onClick={(): void => { comparison.replace([]); setMessage('已清空对比列表。'); }}>清空对比</button></div>
      <p className="collection-status" role="status">{message}</p>
    </header>
    {comparison.temporary && <p className="storage-notice" role="status">当前浏览器无法保存对比选择，可复制对比链接留存。</p>}
    <ProjectPicker comparison={comparison} />
    <div className="collection-summary"><p role="status">已选 <strong>{selected.length} / {MAX_COMPARISON}</strong> 个项目{selected.length === 1 && '，再添加一个即可并排比较。'}</p>
      <label className="difference-filter"><input type="checkbox" checked={selected.length > 1 && onlyDifferent} disabled={selected.length < 2} onChange={(event): void => changeDifferences(event.target.checked)} />只看不同项</label></div>
    {selected.length ? <><p className="comparison-hint">表格内可横向、纵向滚动，项目名称和比较项保持可见。</p>
      <ComparisonTable selected={selected} comparison={comparison} favorites={favorites} onSave={onSave} onlyDifferent={onlyDifferent} />
      <p className="catalog-note">技术栈为当前推荐方案；周期为单人完成核心功能的估算。技术候选、完整功能明细与14周计划见对应资料。</p></>
      : <div className="empty-state"><Columns size={36} /><h2>选择两个方向，开始比较</h2><p>在上方搜索并添加选题，或从目录和收藏中加入，最多同时对比{MAX_COMPARISON}个。</p>
        <SiteLink className="button button-primary" href="#catalog">浏览项目目录</SiteLink></div>}
  </main>;
}
