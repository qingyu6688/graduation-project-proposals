import { useEffect, useRef, type JSX } from 'react';
import { BookmarkSimple, Columns } from '@phosphor-icons/react';
import type { FavoriteBatchControls } from '../types/collections';
import { MAX_COMPARISON } from '../utils/collections';

function batchHint(batch: FavoriteBatchControls, count: number): string {
  if (!batch.selectedIds.length) return `勾选项目后可批量操作。对比已有${count} / ${MAX_COMPARISON}项。`;
  if (batch.plan.overflow) return `本次需新增${batch.plan.newIds.length}项，对比还可加入${MAX_COMPARISON - count}项，请减少${batch.plan.overflow}个尚未加入对比的选择。`;
  if (!batch.plan.newIds.length) return '所选项目均已加入对比，可直接查看对比列表。';
  return `对比已有${count}项，本次新增${batch.plan.newIds.length}项，重复项目不会重复加入。`;
}

export function FavoriteBatchToolbar({ batch, pageIds, comparisonCount }: {
  batch: FavoriteBatchControls; pageIds: number[]; comparisonCount: number;
}): JSX.Element {
  const checkbox = useRef<HTMLInputElement>(null);
  const onPage = pageIds.filter((id) => batch.selectedIds.includes(id)).length;
  const all = pageIds.length > 0 && onPage === pageIds.length;
  const elsewhere = batch.selectedIds.length - onPage;
  useEffect(() => { if (checkbox.current) checkbox.current.indeterminate = onPage > 0 && !all; }, [onPage, all]);
  return <section className="favorite-batch" aria-label="收藏批量操作">
    <div className="favorite-batch-selection"><label><input ref={checkbox} type="checkbox" checked={all} disabled={!pageIds.length}
      onChange={(event): void => batch.selectPage(pageIds, event.target.checked)} />全选本页（{pageIds.length}）</label>
      <span role="status">已选 <strong>{batch.selectedIds.length}</strong> 项{elsewhere > 0 && `，含其他页${elsewhere}项`}</span>
      <button className="text-action" disabled={!batch.selectedIds.length} onClick={batch.clearSelection}>清除选择</button></div>
    <div className="favorite-batch-actions"><button className="button button-outline" disabled={!batch.selectedIds.length} onClick={batch.removeSelected}>
      <BookmarkSimple size={18} />批量取消收藏</button>
      <button className="button button-primary" disabled={!batch.selectedIds.length || !batch.plan.newIds.length || batch.plan.overflow > 0}
        aria-describedby="favorite-batch-hint" onClick={batch.addComparison}><Columns size={18} />一键加入对比</button></div>
    <p id="favorite-batch-hint">{batchHint(batch, comparisonCount)}</p>
    <p className="favorite-batch-note">翻页、排序保留勾选；更换搜索词时清空勾选。</p>
    {batch.message && <p className="favorite-batch-message" role="status">{batch.message}</p>}
  </section>;
}
