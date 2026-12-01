import { useEffect, useRef, type JSX } from 'react';
import { BookmarkSimple, CaretDown, MagnifyingGlass } from '@phosphor-icons/react';
import type { FavoriteFilters, ProjectCollection } from '../types/collections';
import { pageProjects } from '../utils/catalog';
import { comparisonHref, favoriteDefaults, favoriteProjects, favoritesHref, MAX_COMPARISON, readFavoriteFilters } from '../utils/collections';
import { replaceLocation, restorePosition } from '../utils/navigation';
import { Pagination } from '../components/Pagination';
import { ProjectCard } from '../components/ProjectCard';
import { SiteLink } from '../components/SiteLink';
import { FavoriteBatchToolbar } from '../components/FavoriteBatchToolbar';
import { useFavoriteBatch } from '../hooks/useFavoriteBatch';

interface Props {
  favorites: number[]; onSave: (id: number) => void; onReplace: (ids: readonly number[]) => void;
  temporary: boolean; comparison: ProjectCollection; location: string;
}

export default function FavoritesPage({ favorites, onSave, onReplace, temporary, comparison, location }: Props): JSX.Element {
  const filters = readFavoriteFilters(location);
  const selected = favoriteProjects(filters, favorites);
  const pagination = pageProjects(selected, filters.page);
  const batch = useFavoriteBatch({ favorites, matchingIds: selected.map((project) => project.id), query: filters.query, comparison, onReplace });
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = '我的收藏 · 毕设选题库'; heading.current?.focus({ preventScroll: true }); restorePosition(); }, []);
  const update = (patch: Partial<FavoriteFilters>): void => {
    if (patch.query !== undefined && patch.query !== filters.query) batch.clearSelection();
    replaceLocation(favoritesHref({ ...filters, page: 1, ...patch }, window.location.search));
  };
  const turnPage = (page: number): void => { update({ page }); document.getElementById('favorites-controls')?.scrollIntoView({ behavior: 'instant' }); };
  return <main id="top" className="reader-page shell collection-page">
    <header className="reader-heading"><span className="reader-eyebrow"><BookmarkSimple size={20} /> 选题备选清单</span>
      <h1 ref={heading} tabIndex={-1}>我的收藏</h1><p>把感兴趣的方向留在一起，再慢慢筛选。收藏保存在当前浏览器，无需登录。</p>
      <div className="reader-actions"><SiteLink className="button button-outline" href="#catalog">继续浏览项目</SiteLink>
        <SiteLink className="button button-primary" href={comparisonHref(comparison.ids)}>查看对比（{comparison.ids.length} / {MAX_COMPARISON}）</SiteLink>
        <button className="text-action" disabled={!favorites.length} onClick={batch.clearFavorites}>清空收藏</button></div>
    </header>
    {batch.undo && <div className="collection-message" role="status"><span>{batch.undo.mode === 'all' ? '已清空' : '已取消'} {batch.undo.removed.length} 个收藏。</span>
      <button className="text-action" onClick={batch.restore}>{batch.undo.mode === 'all' ? '撤销清空' : '撤销取消收藏'}</button></div>}
    {temporary && <p className="storage-notice" role="status">当前浏览器无法保存收藏，本次修改仅在当前页面保留。</p>}
    {comparison.temporary && <p className="storage-notice" role="status">当前浏览器无法保存对比选择，本次选择仅在当前页面保留。</p>}
    <div id="favorites-controls" className="collection-controls"><label className="search-box"><MagnifyingGlass size={21} /><span className="sr-only">搜索收藏</span>
      <input type="search" maxLength={120} placeholder="在收藏中搜索名称、编号、技术或模块…" value={filters.query} onChange={(event): void => update({ query: event.target.value })} /></label>
      <label className="select-wrap"><span className="sr-only">收藏排序</span><select value={filters.sort} onChange={(event): void => update({ sort: event.target.value as FavoriteFilters['sort'] })}>
        <option value="recent">最近收藏优先</option><option value="id">按编号排序</option><option value="easy">从基础到挑战</option><option value="hard">从挑战到基础</option></select><CaretDown size={15} /></label>
    </div>
    <div className="collection-summary"><p role="status">共 <strong>{favorites.length}</strong> 个收藏{filters.query && <>，匹配 <strong>{selected.length}</strong> 个</>}</p>
      <p>对比最多保留 {MAX_COMPARISON} 个项目。</p></div>
    <FavoriteBatchToolbar batch={batch} pageIds={pagination.items.map((project) => project.id)} comparisonCount={comparison.ids.length} />
    {selected.length > 0 ? <div className="project-grid">{pagination.items.map((project) => <ProjectCard key={project.id} project={project} saved onSave={onSave} comparison={comparison} source="favorites"
      selection={{ checked: batch.selectedIds.includes(project.id), onToggle: batch.toggle }} />)}</div>
      : <div className="empty-state"><BookmarkSimple size={36} /><h2>{favorites.length ? '没有匹配的收藏' : '还没有收藏的选题'}</h2>
        <p>{favorites.length ? '换一个关键词，或清除搜索查看全部收藏。' : '在项目卡片或介绍页点击收藏，就能在这里找到它。'}</p>
        {favorites.length ? <button className="button button-primary" onClick={(): void => update(favoriteDefaults)}>查看全部收藏</button>
          : <SiteLink className="button button-primary" href="#catalog">浏览项目目录</SiteLink>}</div>}
    <Pagination page={pagination.page} pages={pagination.pages} onChange={turnPage} label="收藏分页" />
  </main>;
}
