import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strFromU8, unzipSync } from 'fflate';
import * as documentApi from '../src/api/documents';
import { documents } from '../src/utils/documents';
import { createProjectArchive } from '../src/utils/download';

const original = (path: string): string => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf-8').replace(/\r\n/g, '\n');

function checkArchive(archive: Record<string, Uint8Array>, ids: number[]): void {
  const expected = documents.filter((item) => item.project !== undefined && ids.includes(item.project)
    && (item.kind === 'report' || item.kind === 'functions'));
  expect(Object.keys(archive).sort()).toEqual(expected.map((item) => item.path).sort());
  for (const item of expected) expect(strFromU8(archive[item.path])).toBe(original(item.path));
  expect(expected).toHaveLength(ids.length * 2);
}

describe('收藏项目批量下载', () => {
  it('单题包包含报告和完整功能清单，中文文件名、原路径和正文均保留', async () => {
    const archive = unzipSync(await createProjectArchive([1], (): void => {}));
    checkArchive(archive, [1]);
    expect(Object.keys(archive).every((path) => path.endsWith('.md'))).toBe(true);
  });

  it('跨页及不同类型的选择全部打包，不受四题对比上限影响，不混入未选资料', async () => {
    const ids = [25, 1, 13, 41, 81, 100];
    checkArchive(unzipSync(await createProjectArchive(ids, (): void => {})), ids);
  });

  it('重复和非法编号不会产生重复文件或下载其他项目', async () => {
    const archive = unzipSync(await createProjectArchive([13, 13, NaN, Infinity, -1, 0, 101, 1.5, 1], (): void => {}));
    checkArchive(archive, [13, 1]);
  });

  it('未选择有效项目时拒绝生成空包，并给出中文提示', async () => {
    const progress = vi.fn();
    await expect(createProjectArchive([], progress)).rejects.toThrow('请先勾选');
    await expect(createProjectArchive([0, 101], progress)).rejects.toThrow('请先勾选');
    expect(progress).not.toHaveBeenCalled();
  });

  it('支持全部一百题，进度以两百份文档计数，并固定调用时的选择', async () => {
    const ids = Array.from({ length: 100 }, (_, index) => index + 1);
    const progress: Array<[number, number]> = [];
    const pending = createProjectArchive(ids, (completed, total): void => { progress.push([completed, total]); });
    ids.splice(0, ids.length, 1);
    const archive = unzipSync(await pending);
    checkArchive(archive, Array.from({ length: 100 }, (_, index) => index + 1));
    expect(progress).toEqual(Array.from({ length: 201 }, (_, completed) => [completed, 200]));
  });

  it('任一文档读取失败时整包失败，恢复读取后可重新生成完整包', async () => {
    const load = documentApi.loadDocument;
    const spy = vi.spyOn(documentApi, 'loadDocument').mockImplementation(async (id) => {
      if (id === 'functions-013') throw new Error('资料读取失败');
      return load(id);
    });
    try {
      await expect(createProjectArchive([13], (): void => {})).rejects.toThrow('资料读取失败');
    } finally {
      spy.mockRestore();
    }
    checkArchive(unzipSync(await createProjectArchive([13], (): void => {})), [13]);
  });
});
