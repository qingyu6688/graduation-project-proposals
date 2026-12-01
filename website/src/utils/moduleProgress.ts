import type { FeatureIdentity, ProgressBackup, ProgressSnapshot } from '../types/modules';

export const MAX_PROGRESS_BYTES = 1024 * 1024;
export const progressKey = (projectId: number): string => `graduation-project-progress-v1:${projectId}`;
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;

export function createBackup(projectId: number, features: readonly FeatureIdentity[], completed: readonly string[]): ProgressBackup {
  return { format: 'graduation-project-progress', version: 1, projectId, exportedAt: new Date().toISOString(),
    features: features.map(({ id, text }) => ({ id, text, done: completed.includes(id) })) };
}

export function parseBackup(raw: string, projectId: number, features: readonly FeatureIdentity[]): ProgressBackup {
  if (new TextEncoder().encode(raw).byteLength > MAX_PROGRESS_BYTES) throw new Error('进度文件不能超过1MB。');
  let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new Error('进度文件不是有效的JSON，请选择本站导出的备份。'); }
  if (!value || typeof value !== 'object' || !('format' in value) || value.format !== 'graduation-project-progress'
    || !('version' in value) || value.version !== 1) throw new Error('备份格式或版本不兼容。');
  if (!('projectId' in value) || value.projectId !== projectId) throw new Error('备份属于其他项目，请打开对应项目后恢复。');
  if (!('exportedAt' in value) || typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt))) {
    throw new Error('备份缺少有效的导出时间。');
  }
  if (!('features' in value) || !Array.isArray(value.features) || value.features.length !== features.length) {
    throw new Error('备份中的功能数量与当前清单不一致，尚未导入。');
  }
  const known = new Map(features.map((feature) => [feature.id, feature.text]));
  const seen = new Set<string>();
  const entries = value.features.map((entry: unknown): ProgressBackup['features'][number] => {
    if (!entry || typeof entry !== 'object' || !('id' in entry) || typeof entry.id !== 'string'
      || !('text' in entry) || typeof entry.text !== 'string' || !('done' in entry) || typeof entry.done !== 'boolean'
      || !known.has(entry.id) || known.get(entry.id) !== entry.text || seen.has(entry.id)) {
      throw new Error('备份存在未知、重复或内容已变化的功能项，原进度未修改。');
    }
    seen.add(entry.id);
    return { id: entry.id, text: entry.text, done: entry.done };
  });
  return { format: 'graduation-project-progress', version: 1, projectId, exportedAt: value.exportedAt, features: entries };
}

export function restoredProgress(current: readonly string[], backup: ProgressBackup, mode: 'merge' | 'replace'): string[] {
  const imported = backup.features.filter((feature) => feature.done).map((feature) => feature.id);
  return mode === 'merge' ? [...new Set([...current, ...imported])] : imported;
}

export function createProgressStore(storage: () => StorageAccess): {
  get: (projectId: number, features: readonly FeatureIdentity[]) => ProgressSnapshot;
  set: (projectId: number, features: readonly FeatureIdentity[], completed: readonly string[]) => void;
  reload: (projectId: number) => void;
  subscribe: (projectId: number, listener: () => void) => () => void;
} {
  const snapshots = new Map<number, ProgressSnapshot>();
  const listeners = new Map<number, Set<() => void>>();
  const notify = (id: number): void => { listeners.get(id)?.forEach((callback) => callback()); };
  return {
    get: (id, features): ProgressSnapshot => {
      const cached = snapshots.get(id);
      if (cached) return cached;
      let snapshot: ProgressSnapshot;
      try {
        const raw = storage().getItem(progressKey(id));
        snapshot = { completed: raw ? parseBackup(raw, id, features).features.filter((feature) => feature.done).map((feature) => feature.id) : [],
          temporary: false, warning: '' };
      } catch {
        snapshot = { completed: [], temporary: true,
          warning: '本地进度无法读取或与当前清单不兼容，原记录未修改。当前可临时勾选并导出备份，也可恢复本站导出的有效备份。' };
      }
      snapshots.set(id, snapshot);
      return snapshot;
    },
    set: (id, features, completed): void => {
      const valid = features.filter((feature) => completed.includes(feature.id)).map((feature) => feature.id);
      let snapshot: ProgressSnapshot = { completed: valid, temporary: false, warning: '' };
      try { storage().setItem(progressKey(id), JSON.stringify(createBackup(id, features, valid))); }
      catch { snapshot = { completed: valid, temporary: true, warning: '浏览器无法保存进度，本次勾选仅临时保留，请及时导出备份。' }; }
      snapshots.set(id, snapshot);
      notify(id);
    },
    reload: (id): void => { snapshots.delete(id); notify(id); },
    subscribe: (id, listener): (() => void) => {
      const group = listeners.get(id) ?? new Set();
      group.add(listener);
      listeners.set(id, group);
      return (): void => { group.delete(listener); };
    },
  };
}
