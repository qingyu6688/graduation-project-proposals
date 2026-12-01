import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { unzipSync, strFromU8 } from 'fflate';
import { loadDocument } from '../src/api/documents';
import { documents, documentHeadings, resolveDocumentLink } from '../src/utils/documents';
import { pageHref } from '../src/utils/navigation';
import { createDocumentArchive } from '../src/utils/download';

const original = (path: string): string => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf-8').replace(/\r\n/g, '\n');

describe('站内资料阅读', () => {
  it('100份报告与100份清单完整保留原文，配套资料和旧路径均可读取', async () => {
    expect(documents.filter((item) => item.kind === 'report')).toHaveLength(100);
    expect(documents.filter((item) => item.kind === 'functions')).toHaveLength(100);
    expect(new Set(documents.map((item) => item.id)).size).toBe(documents.length);
    for (const item of documents) {
      const content = await loadDocument(item.id);
      expect(content.markdown).toBe(original(item.path));
      for (const alias of item.aliases) {
        expect(content.legacy?.[alias]).toBe(original(alias));
        expect(resolveDocumentLink('/' + alias, 'README.md')).toEqual({ kind: 'internal', href: `?document=${item.id}` });
      }
    }
    await expect(loadDocument('../../不存在')).rejects.toThrow('未找到');
  });

  it('相对地址、中文编码、GitHub旧链接与章节锚点指向站内资料', () => {
    const path = '开题报告/01-校园服务/001-校园报修管理系统.md';
    expect(resolveDocumentLink('../../功能清单/01-校园服务/001-校园报修管理系统.md#二功能模块', path))
      .toEqual({ kind: 'internal', href: '?document=functions-001#%E4%BA%8C%E5%8A%9F%E8%83%BD%E6%A8%A1%E5%9D%97' });
    expect(resolveDocumentLink('https://github.com/qingyu6688/graduation-project-proposals/blob/main/' + encodeURI(path), 'README.md'))
      .toEqual({ kind: 'internal', href: '?document=report-001' });
    expect(resolveDocumentLink('../../README.md', path)).toEqual({ kind: 'internal', href: '?#catalog' });
    expect(resolveDocumentLink('#章节', path)).toEqual({ kind: 'internal', href: '#章节' });
    expect(resolveDocumentLink('https://github.com/other/project', path).kind).toBe('reference');
    expect(resolveDocumentLink('javascript:alert(1)', path).kind).toBe('reference');
    expect(resolveDocumentLink('/%ZZ', path).kind).toBe('reference');
  });

  it('阅读和返回保留技术筛选、收藏、排序、分页，清除旧阅读路由', () => {
    const search = '?backend=Python&frontend=React&page=2&saved=1&sort=hard&project=41';
    const reader = pageHref('?document=report-041', search);
    expect(new URLSearchParams(reader).get('backend')).toBe('Python');
    expect(new URLSearchParams(reader).get('project')).toBeNull();
    expect(new URLSearchParams(reader).get('page')).toBe('2');
    const back = pageHref('#catalog', reader);
    expect(back).toBe('?backend=Python&frontend=React&page=2&saved=1&sort=hard#catalog');
    expect(pageHref('?view=downloads', reader)).not.toContain('document');
  });

  it('章节目录忽略代码块标题，重复标题使用独立锚点', () => {
    expect(documentHeadings('# 报告\n## 一、背景\n### 技术路线\n```md\n## 不是章节\n```\n## 一、背景')).toEqual([
      { id: '一背景', title: '一、背景', depth: 2 },
      { id: '技术路线', title: '技术路线', depth: 3 },
      { id: '一背景-1', title: '一、背景', depth: 2 },
    ]);
  });

  it('站内ZIP包含200份原始资料及所有配套文档、兼容入口', async () => {
    let completed = 0;
    const archive = unzipSync(await createDocumentArchive((count) => { completed = count; }));
    expect(completed).toBe(documents.length);
    for (const item of documents) {
      expect(strFromU8(archive[item.path])).toBe(original(item.path));
      for (const alias of item.aliases) expect(strFromU8(archive[alias])).toBe(original(alias));
    }
    expect(Object.keys(archive).filter((path) => /^开题报告\/.*\/\d{3}-/.test(path))).toHaveLength(100);
    expect(Object.keys(archive).filter((path) => /^功能清单\/.*\/\d{3}-/.test(path))).toHaveLength(100);
  });
});
