import { useEffect, useRef, useState, type ChangeEvent, type JSX } from 'react';
import type { FeatureIdentity, ProgressBackup } from '../types/modules';
import { createBackup, MAX_PROGRESS_BYTES, parseBackup, restoredProgress } from '../utils/moduleProgress';
import { saveFile } from '../utils/download';

interface Props {
  projectId: number; features: readonly FeatureIdentity[]; completed: readonly string[];
  apply: (ids: readonly string[]) => void; undo: () => void; canUndo: boolean;
}
export function ModuleProgressTools({ projectId, features, completed, apply, undo, canUndo }: Props): JSX.Element {
  const [pending, setPending] = useState<ProgressBackup | 'clear' | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [message, setMessage] = useState('');
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const active = useRef(true);
  useEffect(() => { active.current = true; return (): void => { active.current = false; }; }, []);
  const backup = (): void => {
    try {
      saveFile(JSON.stringify(createBackup(projectId, features, completed), null, 2), `${String(projectId).padStart(3, '0')}-功能进度备份.json`, 'application/json;charset=utf-8');
      setMessage('已导出本题进度备份，文件仅包含功能编号、文字和个人完成状态。');
    } catch { setMessage('备份下载失败，请检查浏览器下载设置后重试。'); }
  };
  const readFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPending(null); setReading(true); setMessage('正在检查进度文件…');
    try {
      if (file.size > MAX_PROGRESS_BYTES) throw new Error('进度文件不能超过1MB。');
      const raw = await file.text().catch((): never => { throw new Error('无法读取进度文件，请重新选择文件，原进度未修改。'); });
      const parsed = parseBackup(raw, projectId, features);
      if (active.current) { setPending(parsed); setMode('merge'); setMessage('文件校验通过，请查看下方恢复预览。'); }
    } catch (error: unknown) {
      if (active.current) setMessage(error instanceof Error ? error.message : '无法读取进度文件，原进度未修改。');
    } finally { if (active.current) setReading(false); }
  };
  const next = pending === 'clear' ? [] : pending ? restoredProgress(completed, pending, mode) : [];
  const added = next.filter((id) => !completed.includes(id)).length;
  const removed = completed.filter((id) => !next.includes(id)).length;
  return <div className="module-progress-tools no-print">
    <div className="module-actions">
      <button type="button" className="button button-small button-outline" onClick={backup}>备份本题进度</button>
      <button type="button" className="button button-small button-outline" disabled={reading} onClick={(): void => input.current?.click()}>恢复进度备份</button>
      <input ref={input} type="file" accept=".json,application/json" aria-label="选择本题进度备份" hidden onChange={(event): void => { void readFile(event); }} />
      <button type="button" className="button button-small button-quiet" disabled={!completed.length} onClick={(): void => setPending('clear')}>清空本题进度</button>
      <button type="button" className="button button-small button-quiet" disabled={!canUndo} onClick={(): void => { undo(); setPending(null); setMessage('已撤销最近一次进度修改。'); }}>撤销进度修改</button>
    </div>
    {pending && <div className="progress-preview" role="region" aria-label="进度恢复预览">
      <strong>{pending === 'clear' ? '清空本题的个人完成标记' : '恢复本题进度'}</strong>
      {pending !== 'clear' && <label>恢复方式<select value={mode} onChange={(event): void => setMode(event.target.value === 'replace' ? 'replace' : 'merge')}>
        <option value="merge">合并完成项，保留现有勾选</option><option value="replace">以备份替换本题进度</option></select></label>}
      <p>目前完成 {completed.length} 项，操作后完成 {next.length} 项；新增完成 {added} 项，取消完成 {removed} 项。只影响本题，可撤销。</p>
      <div className="module-actions"><button type="button" className="button button-small button-primary" onClick={(): void => {
        apply(next); setPending(null); setMessage('本题进度已更新，可撤销最近一次修改。');
      }}>确认{pending === 'clear' ? '清空' : '恢复'}</button>
        <button type="button" className="button button-small button-outline" onClick={(): void => { setPending(null); setMessage('已取消，原进度未修改。'); }}>取消</button></div>
    </div>}
    <p className="module-status" role="status">{message}</p>
  </div>;
}
