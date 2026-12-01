import { useEffect, useRef, useState, type JSX } from 'react';
import { BookmarkSimple, CaretDown, Columns, DownloadSimple } from '@phosphor-icons/react';
import { useProjectDownload } from '../hooks/useProjectDownload';
import type { FavoriteBatchControls } from '../types/collections';
import type { ProjectDownloadType } from '../types/document';
import { MAX_COMPARISON } from '../utils/collections';
import { getProjectDownloadOption, PROJECT_DOWNLOAD_OPTIONS } from '../utils/download';

function batchHint(batch: FavoriteBatchControls, count: number): string {
  if (!batch.selectedIds.length) return `勾选项目后可批量操作。对比已有${count} / ${MAX_COMPARISON}项。`;
  if (batch.plan.overflow) return `本次需新增${batch.plan.newIds.length}项，对比还可加入${MAX_COMPARISON - count}项，请减少${batch.plan.overflow}个尚未加入对比的选择。`;
  if (!batch.plan.newIds.length) return '所选项目均已加入对比，可直接查看对比列表。';
  return `对比已有${count}项，本次新增${batch.plan.newIds.length}项，重复项目不会重复加入。`;
}

export function FavoriteBatchToolbar({ batch, pageIds, comparisonCount }: {
  batch: FavoriteBatchControls; pageIds: number[]; comparisonCount: number;
}): JSX.Element {
  const download = useProjectDownload();
  const [downloadType, setDownloadType] = useState<ProjectDownloadType>('both');
  const downloadOption = getProjectDownloadOption(downloadType);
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
        aria-describedby="favorite-batch-hint" onClick={batch.addComparison}><Columns size={18} />一键加入对比</button>
      <label className="favorite-download-type"><span>下载类型</span><span className="select-wrap">
        <select value={downloadType} disabled={download.busy} aria-describedby="favorite-download-hint" onChange={(event): void => {
          const option = PROJECT_DOWNLOAD_OPTIONS.find((item) => item.type === event.target.value);
          if (option) setDownloadType(option.type);
        }}>{PROJECT_DOWNLOAD_OPTIONS.map((option) => <option key={option.type} value={option.type}>
            {option.type === 'both' ? '两者一起下载' : `只下载${option.label}`}</option>)}</select><CaretDown size={15} /></span></label>
      <button className="button button-outline" disabled={!batch.selectedIds.length || download.busy} aria-busy={download.busy}
        aria-describedby="favorite-download-hint" onClick={(): void => { void download.download(batch.selectedIds, downloadType); }}>
        <DownloadSimple size={18} />{download.busy ? '正在打包…' : '批量下载资料'}</button></div>
    <p id="favorite-batch-hint">{batchHint(batch, comparisonCount)}</p>
    <p id="favorite-download-hint" className="favorite-batch-note">{batch.selectedIds.length > 0
      ? `下载所选${batch.selectedIds.length}题的${downloadOption.label}，共${batch.selectedIds.length * downloadOption.kinds.length}份Markdown。`
      : `勾选后可打包下载对应的${downloadOption.label}。`} ZIP格式，下载不限4题。</p>
    <p className="favorite-batch-note">翻页、排序保留勾选；更换搜索词时清空勾选。</p>
    {batch.message && <p className="favorite-batch-message" role="status">{batch.message}</p>}
    {download.message && <p className={download.failed ? 'favorite-batch-note' : 'favorite-batch-message'} role={download.failed ? 'alert' : 'status'}>{download.message}</p>}
  </section>;
}
