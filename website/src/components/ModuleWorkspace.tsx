import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { flushSync } from 'react-dom';
import type { Project, ProjectModule } from '../types/catalog';
import type { ModuleFilters } from '../types/modules';
import { useLocation } from '../hooks/useLocation';
import { useModuleProgress } from '../hooks/useModuleProgress';
import { loadDocument } from '../api/documents';
import { saveFile } from '../utils/download';
import { featureCode, featureIdentities, filterModules, moduleAnchor, moduleCsv, moduleDefaults, moduleFilterHref, progressMarkdown, readModuleFilters } from '../utils/modules';
import { replaceLocation, restorePosition } from '../utils/navigation';
import { ModuleItem } from './ModuleItem';
import { ModuleToolbar } from './ModuleToolbar';
import { ModuleProgressTools } from './ModuleProgressTools';

interface Props { project: Project; modules: ProjectModule[]; documentMode?: boolean }
export function ModuleWorkspace({ project, modules, documentMode = false }: Props): JSX.Element {
  const location = useLocation();
  const identities = useMemo(() => featureIdentities(project.id, modules), [project.id, modules]);
  const progress = useModuleProgress(project.id, identities);
  const filters = readModuleFilters(location, modules);
  const visible = filterModules(project.id, modules, filters, progress.completed);
  const [opened, setOpened] = useState<Set<number>>(() => new Set([0]));
  const [includeDesign, setIncludeDesign] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [message, setMessage] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [anchorRequest, setAnchorRequest] = useState(0);
  const lastAnchor = useRef('');
  const active = useRef(true);
  const hash = location.split('#')[1] ?? '';
  useEffect(() => { active.current = true; return (): void => { active.current = false; }; }, []);
  useEffect(() => {
    // 同一锚点再次点击时浏览器不会触发hashchange，也要重新展开被收起或筛掉的模块。
    const followAnchor = (event: MouseEvent): void => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!/^#(?:m\d{2}-|\d{3}-m\d{2}-f\d{2})/.test(link?.getAttribute('href') ?? '')) return;
      lastAnchor.current = '';
      setAnchorRequest((value) => value + 1);
    };
    document.addEventListener('click', followAnchor);
    return (): void => document.removeEventListener('click', followAnchor);
  }, []);
  useEffect(() => {
    const before = (): void => flushSync(() => setPrinting(true));
    const after = (): void => setPrinting(false);
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    return (): void => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  useEffect(() => {
    if (lastAnchor.current === hash) return;
    lastAnchor.current = hash;
    let target = hash;
    try { target = decodeURIComponent(hash); } catch { return; }
    const index = modules.findIndex((module, number) => moduleAnchor(module, number) === target
      || module.features.some((_, feature) => featureCode(project.id, number, feature).toLowerCase() === target));
    if (index < 0) return;
    setOpened((current) => new Set([...current, index]));
    const found = visible.find((item) => item.index === index);
    if (!found || target.startsWith(`${String(project.id).padStart(3, '0')}-`)
      && !found.features.some((feature) => featureCode(project.id, index, feature).toLowerCase() === target)) {
      replaceLocation(moduleFilterHref(window.location.search, window.location.hash, moduleDefaults));
      setMessage('已清除模块筛选，以显示链接指定的功能；目录条件和页码保持不变。');
    }
    requestAnimationFrame(() => {
      if (active.current && window.location.hash.slice(1) === hash) restorePosition();
    });
  }, [hash, anchorRequest, modules, project.id, visible]);
  const update = (value: Partial<ModuleFilters>): void => {
    replaceLocation(moduleFilterHref(window.location.search, window.location.hash, { ...filters, ...value }));
  };
  const copyLink = async (id: string): Promise<void> => {
    const url = new URL(window.location.href); url.hash = id;
    try { await navigator.clipboard.writeText(url.href); setMessage('链接已复制，包含当前筛选条件和页码。'); }
    catch { setMessage(`复制未成功，可复制此链接：${url.href}`); }
  };
  const downloadProgress = async (): Promise<void> => {
    setDownloading(true); setMessage('正在准备个人进度清单…');
    const selected = [...progress.completed];
    try {
      const document = await loadDocument(`functions-${String(project.id).padStart(3, '0')}`);
      if (!active.current) return;
      const personal = progressMarkdown(document.markdown, selected).replace(/^(# .+)\n/, '$1\n\n> 个人进度副本：勾选来自本浏览器记录，不代表仓库提供了已实现的业务系统。\n');
      saveFile(personal, `${String(project.id).padStart(3, '0')}-${project.title}-个人进度.md`, 'text/markdown;charset=utf-8');
      setMessage('已下载本题全部功能的个人进度副本，原始资料未修改。');
    } catch { if (active.current) setMessage('进度清单下载失败，请检查网络后重试，现有勾选已保留。'); }
    finally { if (active.current) setDownloading(false); }
  };
  const exportCsv = (): void => {
    try {
      saveFile(moduleCsv(project.id, visible, progress.completed, includeDesign), `${String(project.id).padStart(3, '0')}-${project.title}-功能清单.csv`, 'text/csv;charset=utf-8');
      setMessage('已导出当前筛选结果，可使用表格软件打开CSV。');
    } catch { setMessage('表格下载失败，请检查浏览器下载设置后重试。'); }
  };
  const required = identities.filter((item) => item.required);
  const requiredDone = required.filter((item) => progress.completed.includes(item.id)).length;
  const count = visible.reduce((sum, item) => sum + item.features.length, 0);
  const filtered = Object.values(filters).some(Boolean);
  return <div className={`module-workspace ${includeDesign ? 'print-design' : ''}`}>
    <div className="module-print-title"><h2>{project.title} · 功能清单</h2><p>本次打印 {visible.length} 个模块、{count} 个功能点。个人勾选仅表示本机记录。</p></div>
    <p className="detail-hint">{project.moduleCount} 个模块，{project.featureCount} 个功能点。以下为拟实现范围，只有实际完成并验证后才勾选。</p>
    <div className="module-progress-summary" aria-label="本题个人进度"><strong>个人进度 {progress.completed.length} / {identities.length}</strong>
      <progress max={identities.length} value={progress.completed.length} aria-label="本题功能完成进度" />
      <span>必做 {requiredDone} / {required.length} · 可选 {progress.completed.length - requiredDone} / {identities.length - required.length}</span></div>
    <p className="detail-hint no-print">仅保存在本浏览器，不会上传或修改原始资料。清除浏览器数据前请备份。</p>
    {progress.warning && <p className="storage-notice" role="status">{progress.warning}</p>}
    <ModuleProgressTools projectId={project.id} features={identities} completed={progress.completed} apply={progress.apply} undo={progress.undo} canUndo={progress.canUndo} />
    <ModuleToolbar modules={modules} filters={filters} update={update} />
    <div className="module-results" aria-live="polite">显示 {visible.length} / {modules.length} 个模块、{count} / {identities.length} 个功能点{filtered ? '（已筛选）' : ''}</div>
    {filtered && <p className="module-print-filters">当前条件：{Object.values(filters).filter(Boolean).join(' · ')}</p>}
    <div className="module-actions no-print">
      <button type="button" className="button button-small button-outline" disabled={!visible.length} onClick={(): void => setOpened(new Set([...opened, ...visible.map((item) => item.index)]))}>全部展开当前结果</button>
      <button type="button" className="button button-small button-outline" disabled={!visible.length} onClick={(): void => setOpened(new Set([...opened].filter((index) => !visible.some((item) => item.index === index))))}>全部收起当前结果</button>
      <button type="button" className="button button-small button-quiet" disabled={!filtered} onClick={(): void => update(moduleDefaults)}>清除模块筛选</button>
    </div>
    <div className="module-export no-print"><label><input type="checkbox" checked={includeDesign} onChange={(event): void => setIncludeDesign(event.target.checked)} />表格与打印包含实施参考</label>
      <div className="module-actions"><button type="button" className="button button-small button-outline" disabled={!count} onClick={exportCsv}>导出当前结果 CSV</button>
        <button type="button" className="button button-small button-outline" disabled={!count} onClick={(): void => window.print()}>打印 / 保存 PDF</button>
        <button type="button" className="button button-small button-outline" disabled={downloading} onClick={(): void => { void downloadProgress(); }}>下载本题进度 Markdown</button></div>
      <p className="detail-hint">打印当前筛选结果，可在浏览器打印窗口选择“另存为 PDF”；进度 Markdown 包含本题全部功能。</p></div>
    <p className="module-status no-print" role="status">{message}</p>
    {documentMode && <><h2 id="功能模块与页面">功能模块与页面</h2><nav className="module-index" aria-label="本题模块索引">
      {visible.map(({ module, index }) => <a key={index} href={`#${moduleAnchor(module, index)}`}>M{String(index + 1).padStart(2, '0')} {module.name}<small>{module.priority} · {module.kind}</small></a>)}</nav>
      <h2 id="全部功能点与验收">全部功能点与验收</h2></>}
    {!count && <div className="empty-state"><h3>没有符合条件的功能</h3><p>可调整关键词、角色或完成状态，或清除模块筛选查看全部功能。</p></div>}
    <div className="modules-list">{visible.map(({ module, index, features }) => <ModuleItem key={index} projectId={project.id} module={module} index={index}
      features={features} completed={progress.completed} open={opened.has(index)} printing={printing} includeDesign={includeDesign} documentMode={documentMode}
      toggleOpen={(): void => setOpened((current) => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; })}
      toggleFeature={progress.toggle} copyLink={(id): void => { void copyLink(id); }} />)}</div>
  </div>;
}
