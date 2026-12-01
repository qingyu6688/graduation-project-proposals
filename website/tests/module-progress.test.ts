import { describe, expect, it } from 'vitest';
import { createBackup, createProgressStore, MAX_PROGRESS_BYTES, parseBackup, progressKey, restoredProgress } from '../src/utils/moduleProgress';
import type { FeatureIdentity } from '../src/types/modules';

const features: FeatureIdentity[] = [
  { id: '001-M01-F01', text: '登录退出', required: true },
  { id: '001-M02-F01', text: '导出记录', required: false },
];
const backup = createBackup(1, features, [features[0].id]);
function memoryStorage(): Storage {
  const entries = new Map<string, string>();
  return { get length(): number { return entries.size; }, clear: (): void => entries.clear(),
    getItem: (key): string | null => entries.get(key) ?? null, key: (index): string | null => [...entries.keys()][index] ?? null,
    removeItem: (key): void => { entries.delete(key); }, setItem: (key, value): void => { entries.set(key, value); } };
}

describe('本地功能进度与备份', () => {
  it('备份往返包含全部功能及完成状态', () => {
    expect(parseBackup(JSON.stringify(backup), 1, features)).toEqual(backup);
    expect(backup.features.map((feature) => feature.done)).toEqual([true, false]);
  });
  it.each([
    ['错误项目', { ...backup, projectId: 2 }], ['错误版本', { ...backup, version: 2 }],
    ['错误格式', { ...backup, format: '其他' }], ['错误日期', { ...backup, exportedAt: '未知' }],
    ['缺少功能', { ...backup, features: backup.features.slice(0, 1) }],
    ['重复编号', { ...backup, features: [backup.features[0], backup.features[0]] }],
    ['未知编号', { ...backup, features: [{ ...backup.features[0], id: '001-M99-F99' }, backup.features[1]] }],
    ['内容已变化', { ...backup, features: [{ ...backup.features[0], text: '已被替换的功能' }, backup.features[1]] }],
    ['状态类型错误', { ...backup, features: [{ ...backup.features[0], done: 'true' }, backup.features[1]] }],
  ])('拒绝%s，不产生部分导入', (_, value) => {
    expect(() => parseBackup(JSON.stringify(value), 1, features)).toThrow();
  });
  it('拒绝损坏JSON和超限文件', () => {
    expect(() => parseBackup('{坏文件', 1, features)).toThrow('有效的JSON');
    expect(() => parseBackup(' '.repeat(MAX_PROGRESS_BYTES + 1), 1, features)).toThrow('1MB');
  });
  it('合并保留原勾选，替换准确恢复未完成状态，备份不被修改', () => {
    expect(restoredProgress([features[1].id], backup, 'merge')).toEqual([features[1].id, features[0].id]);
    expect(restoredProgress([features[1].id], backup, 'replace')).toEqual([features[0].id]);
    expect(backup.features[1].done).toBe(false);
  });
  it('状态按项目隔离，刷新可恢复，保存仅接受已知编号', () => {
    const storage = memoryStorage();
    const store = createProgressStore(() => storage);
    expect(store.get(1, features).completed).toEqual([]);
    store.set(1, features, [features[0].id, '未知']);
    expect(store.get(2, []).completed).toEqual([]);
    expect(createProgressStore(() => storage).get(1, features).completed).toEqual([features[0].id]);
    expect(storage.getItem(progressKey(2))).toBeNull();
  });
  it('不主动覆盖损坏存储，提示用户恢复或导出', () => {
    const storage = memoryStorage(); storage.setItem(progressKey(1), '损坏');
    const state = createProgressStore(() => storage).get(1, features);
    expect(state.temporary).toBe(true); expect(state.warning).not.toBe('');
    expect(storage.getItem(progressKey(1))).toBe('损坏');
  });
  it('读写受限时保留内存进度，可切换页面继续使用并备份', () => {
    const store = createProgressStore(() => { throw new Error('存储受限'); });
    store.get(1, features); store.set(1, features, [features[1].id]);
    expect(store.get(1, features)).toMatchObject({ completed: [features[1].id], temporary: true });
    expect(createBackup(1, features, store.get(1, features).completed).features[1].done).toBe(true);
  });
  it('订阅更新与跨标签重读有效，取消订阅后不再通知', () => {
    const storage = memoryStorage(); const store = createProgressStore(() => storage);
    let changes = 0;
    const unsubscribe = store.subscribe(1, () => { changes += 1; });
    store.set(1, features, [features[0].id]);
    storage.setItem(progressKey(1), JSON.stringify(createBackup(1, features, [])));
    store.reload(1);
    expect(store.get(1, features).completed).toEqual([]);
    expect(changes).toBe(2);
    unsubscribe(); store.set(1, features, []); expect(changes).toBe(2);
  });
  it('用操作前快照可撤销清空和替换', () => {
    const store = createProgressStore(() => memoryStorage());
    store.set(1, features, [features[0].id]);
    const previous = store.get(1, features).completed;
    store.set(1, features, []);
    store.set(1, features, previous);
    expect(store.get(1, features).completed).toEqual([features[0].id]);
  });
});
